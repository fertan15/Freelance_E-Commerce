import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export const workerController = {
  handleOrderNotification: asyncHandler(async (req, res) => {
    const { eventType, orderId, clientId, freelancerId, status, metadata, dispatchedAt } =
      req.body || {};

    console.info(
      `[Worker:OrderNotification] mode=${req.workerIdentity?.mode} event=${eventType} orderId=${orderId} status=${status} client=${clientId} freelancer=${freelancerId} dispatchedAt=${dispatchedAt}`,
      metadata ? JSON.stringify(metadata) : ''
    );

    return sendSuccess(res, 200, 'Order notification task processed.', {
      processed: true,
      workerIdentity: req.workerIdentity,
      eventType,
      orderId,
      status,
    });
  }),
};
