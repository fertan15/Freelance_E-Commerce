#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# GCP Least-Privilege IAM & Service Account Provisioning Script
# Provisions three isolated Service Accounts (never using Default Compute SA):
#   1. sa-freelance-runtime       -> Cloud Run API runtime (Cloud SQL, GCS, Tasks enqueue)
#   2. sa-freelance-tasks-invoker -> Cloud Tasks OIDC caller (Cloud Run invoker ONLY)
#   3. sa-freelance-cicd          -> CI/CD deployment pipeline
#
# Usage:
#   export GCP_PROJECT_ID="your-gcp-project-id"
#   export GCP_REGION="asia-southeast2"
#   export CLOUD_RUN_SERVICE="freelance-marketplace-api"
#   export GCS_PUBLIC_BUCKET="${GCP_PROJECT_ID}-freelance-public"
#   export GCS_PRIVATE_BUCKET="${GCP_PROJECT_ID}-freelance-private"
#   bash infra/setup-iam.sh
# ==============================================================================

PROJECT_ID="${GCP_PROJECT_ID:?Set GCP_PROJECT_ID}"
REGION="${GCP_REGION:-asia-southeast2}"
SERVICE_NAME="${CLOUD_RUN_SERVICE:-freelance-marketplace-api}"
PUBLIC_BUCKET="${GCS_PUBLIC_BUCKET:-${PROJECT_ID}-freelance-public}"
PRIVATE_BUCKET="${GCS_PRIVATE_BUCKET:-${PROJECT_ID}-freelance-private}"
QUEUE_NAME="${CLOUD_TASKS_QUEUE:-order-notifications-queue}"

SA_RUNTIME="sa-freelance-runtime@${PROJECT_ID}.iam.gserviceaccount.com"
SA_INVOKER="sa-freelance-tasks-invoker@${PROJECT_ID}.iam.gserviceaccount.com"
SA_CICD="sa-freelance-cicd@${PROJECT_ID}.iam.gserviceaccount.com"

echo "==> Configuring project: ${PROJECT_ID} (${REGION})"
gcloud config set project "${PROJECT_ID}"

echo "==> Enabling required GCP APIs..."
gcloud services enable \
  run.googleapis.com \
  sqladmin.googleapis.com \
  storage.googleapis.com \
  cloudtasks.googleapis.com \
  secretmanager.googleapis.com \
  artifactregistry.googleapis.com \
  iam.googleapis.com

echo "==> Creating isolated Service Accounts..."
create_sa_if_missing() {
  local name="$1"
  local display_name="$2"
  if ! gcloud iam service-accounts describe "${name}@${PROJECT_ID}.iam.gserviceaccount.com" >/dev/null 2>&1; then
    gcloud iam service-accounts create "${name}" --display-name="${display_name}"
  else
    echo "Service account ${name} already exists."
  fi
}

create_sa_if_missing "sa-freelance-runtime" "Freelance Marketplace Cloud Run Runtime SA"
create_sa_if_missing "sa-freelance-tasks-invoker" "Freelance Marketplace Cloud Tasks OIDC Invoker SA"
create_sa_if_missing "sa-freelance-cicd" "Freelance Marketplace CI/CD Deployment SA"

echo "==> Creating GCS buckets (uniform bucket-level access)..."
gcloud storage buckets create "gs://${PUBLIC_BUCKET}" --location="${REGION}" --uniform-bucket-level-access || true
gcloud storage buckets create "gs://${PRIVATE_BUCKET}" --location="${REGION}" --uniform-bucket-level-access || true

# Public bucket: public read for avatars/ & gigs/, write-only by runtime SA
gcloud storage buckets add-iam-policy-binding "gs://${PUBLIC_BUCKET}" \
  --member="allUsers" \
  --role="roles/storage.objectViewer"

gcloud storage buckets add-iam-policy-binding "gs://${PUBLIC_BUCKET}" \
  --member="serviceAccount:${SA_RUNTIME}" \
  --role="roles/storage.objectAdmin"

# Private bucket: strictly accessible by runtime SA (which issues V4 Signed URLs)
gcloud storage buckets add-iam-policy-binding "gs://${PRIVATE_BUCKET}" \
  --member="serviceAccount:${SA_RUNTIME}" \
  --role="roles/storage.objectAdmin"

echo "==> Granting minimal roles to sa-freelance-runtime..."
# Cloud SQL Client
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${SA_RUNTIME}" \
  --role="roles/cloudsql.client"

# Cloud Tasks Enqueuer (create tasks only, cannot manage queues globally)
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${SA_RUNTIME}" \
  --role="roles/cloudtasks.enqueuer"

# Secret Manager Secret Accessor (for runtime secrets like JWT_SECRET, GEMINI_API_KEY)
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${SA_RUNTIME}" \
  --role="roles/secretmanager.secretAccessor"

# Allow runtime SA to sign GCS V4 URLs without static JSON keys via IAM Credentials API
gcloud iam service-accounts add-iam-policy-binding "${SA_RUNTIME}" \
  --member="serviceAccount:${SA_RUNTIME}" \
  --role="roles/iam.serviceAccountTokenCreator"

# Allow runtime SA to attach sa-freelance-tasks-invoker as OIDC token identity on Cloud Tasks
gcloud iam service-accounts add-iam-policy-binding "${SA_INVOKER}" \
  --member="serviceAccount:${SA_RUNTIME}" \
  --role="roles/iam.serviceAccountUser"

echo "==> Creating Cloud Tasks queue (${QUEUE_NAME})..."
gcloud tasks queues create "${QUEUE_NAME}" --location="${REGION}" || true

echo "==> Granting Cloud Run Invoker role to sa-freelance-tasks-invoker..."
# Note: Run after initial Cloud Run service deployment, or re-run safely anytime
gcloud run services add-iam-policy-binding "${SERVICE_NAME}" \
  --region="${REGION}" \
  --member="serviceAccount:${SA_INVOKER}" \
  --role="roles/run.invoker" || echo "Cloud Run service not deployed yet; re-run after first deploy."

echo "==> Granting deployment roles to sa-freelance-cicd..."
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${SA_CICD}" \
  --role="roles/run.developer"

gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${SA_CICD}" \
  --role="roles/artifactregistry.writer"

gcloud iam service-accounts add-iam-policy-binding "${SA_RUNTIME}" \
  --member="serviceAccount:${SA_CICD}" \
  --role="roles/iam.serviceAccountUser"

echo "✅ Least-privilege IAM setup complete!"
echo "Runtime SA:       ${SA_RUNTIME}"
echo "Tasks Invoker SA: ${SA_INVOKER}"
echo "CI/CD SA:         ${SA_CICD}"
