import { CloudTasksClient } from '@google-cloud/tasks';
import { env } from '../config/env.js';

let cloudTasksClient = null;

/**
 * Lazily creates the Google Cloud Tasks client when TASK_DRIVER=cloudtasks.
 * @returns {CloudTasksClient}
 */
const getCloudTasksClient = () => {
  if (!cloudTasksClient) {
    cloudTasksClient = new CloudTasksClient();
  }
  return cloudTasksClient;
};

export const taskService = {
  /**
   * Dispatches an asynchronous order notification background task.
   * - TASK_DRIVER=local: executes in-process via setImmediate -> local HTTP POST with x-worker-secret.
   * - TASK_DRIVER=cloudtasks: enqueues an OIDC-authenticated HTTP task in Google Cloud Tasks.
   *
   * @param {Object} payload
   * @param {string} payload.eventType
   * @param {string} payload.orderId
   * @param {string} payload.clientId
   * @param {string} payload.freelancerId
   * @param {string} payload.status
   * @param {Record<string, unknown>} [payload.metadata]
   * @returns {Promise<{ driver: string, queued: boolean, taskName?: string }>}
   */
  async dispatchOrderNotification(payload) {
    const taskBody = {
      ...payload,
      dispatchedAt: new Date().toISOString(),
    };

    if (env.TASK_DRIVER === 'cloudtasks') {
      const client = getCloudTasksClient();
      const parent = client.queuePath(
        env.GCP_PROJECT_ID,
        env.GCP_LOCATION,
        env.CLOUD_TASKS_QUEUE
      );

      const url = `${env.WORKER_BASE_URL.replace(/\/$/, '')}/api/v1/workers/order-notifications`;

      const [response] = await client.createTask({
        parent,
        task: {
          httpRequest: {
            httpMethod: 'POST',
            url,
            headers: {
              'Content-Type': 'application/json',
            },
            body: Buffer.from(JSON.stringify(taskBody)).toString('base64'),
            oidcToken: {
              serviceAccountEmail: env.TASKS_INVOKER_SA_EMAIL,
              audience: env.WORKER_BASE_URL,
            },
          },
        },
      });

      return {
        driver: 'cloudtasks',
        queued: true,
        taskName: response.name,
      };
    }

    // Local async dispatch via setImmediate calling the worker endpoint with LOCAL_WORKER_SECRET
    const workerUrl = `${env.BASE_URL.replace(/\/$/, '')}/api/v1/workers/order-notifications`;
    setImmediate(async () => {
      try {
        const response = await fetch(workerUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-worker-secret': env.LOCAL_WORKER_SECRET,
          },
          body: JSON.stringify(taskBody),
        });

        if (!response.ok) {
          console.error(
            `[LocalTaskQueue] Worker returned ${response.status} for event ${payload.eventType} on order ${payload.orderId}`
          );
        }
      } catch (err) {
        console.error('[LocalTaskQueue] Async worker dispatch failed:', err.message);
      }
    });

    return {
      driver: 'local',
      queued: true,
    };
  },
};
