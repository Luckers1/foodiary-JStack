# Foodiary API

A serverless backend for a food diary application, developed as a hands-on learning project through the JStack platform by Mateus Silva.

This repository focuses on building a TypeScript API, integrating managed AWS services, modelling application data in DynamoDB, and separating application logic from infrastructure.

> **Project status:** Educational backend implementation. The repository contains the API and AWS infrastructure definitions; it does not contain a standalone frontend or a completed asynchronous meal-processing pipeline. A live deployment and end-to-end tests are not claimed here.

## Features

- Account registration, sign-in, access-token refresh, and password recovery with Amazon Cognito.
- Authenticated account, profile, and goal endpoints.
- Meal-record creation with direct image or audio uploads to Amazon S3 using short-lived presigned POST forms.
- Meal retrieval by ID and daily listing of successfully processed records.
- Request validation with Zod and centralized HTTP error mapping.
- Account-scoped database access using an internal account identifier from Cognito JWT claims.

## Architecture

```mermaid
flowchart LR
    Client["API client"] --> API["API Gateway HTTP API"]
    API --> Lambda["AWS Lambda handlers"]
    Lambda --> App["Controllers and use cases"]
    App --> Cognito["Amazon Cognito"]
    App --> Dynamo["Amazon DynamoDB"]
    App --> Sign["Generate presigned POST"]
    Sign --> Client
    Client -->|Media upload| S3["Amazon S3"]
    CDN["CloudFront configuration"] --> S3
    Cognito --> SES["Amazon SES"]
```

The API is configured with the Serverless Framework and includes separate YAML definitions for functions and AWS resources.

**Engineering highlights**

- **Application structure:** controllers, entities, use cases, queries, AWS gateways, repositories, and HTTP adapters.
- **Data modelling:** a DynamoDB single-table design with a composite primary key and a global secondary index used for daily meal queries. The table configuration enables point-in-time recovery and deletion protection.
- **Registration:** a unit-of-work abstraction for related DynamoDB writes, with a saga compensation step for Cognito user creation.
- **Authentication:** API Gateway JWT authorization for protected routes and an internal account ID added through a Cognito pre-token-generation trigger.
- **Media:** file upload signatures restrict the object key, content type, and declared size. The infrastructure includes an S3 origin and a CloudFront distribution definition.

## Technology stack

| Area | Technologies |
| --- | --- |
| Backend | Node.js, TypeScript, Zod |
| Serverless infrastructure | Serverless Framework, AWS Lambda, API Gateway |
| Authentication | Amazon Cognito, JWT |
| Data | Amazon DynamoDB, AWS SDK for JavaScript |
| Storage and delivery | Amazon S3, presigned POST, CloudFront |
| Email | Amazon SES, React Email |
| Build and tooling | esbuild, ESLint, pnpm |

## HTTP API

| Method | Route | Authentication |
| --- | --- | --- |
| POST | `/auth/sign-up` | Public |
| POST | `/auth/sign-in` | Public |
| POST | `/auth/refresh-token` | Public |
| POST | `/auth/forgot-password` | Public |
| POST | `/auth/forgot-password/confirm` | Public |
| GET | `/me` | Cognito JWT |
| PUT | `/profiles` | Cognito JWT |
| PUT | `/goals` | Cognito JWT |
| POST | `/meals` | Cognito JWT |
| GET | `/meals?date=YYYY-MM-DD` | Cognito JWT |
| GET | `/meals/{mealId}` | Cognito JWT |

For request and response details, see the controllers and validation schemas in [src/application/controllers](src/application/controllers) and the HTTP route definitions in [sls/functions](sls/functions).

## Repository structure

```text
src/
  application/     # Controllers, entities, use cases, queries, validation
  infra/           # AWS clients, DynamoDB repositories, gateways, email templates
  kernel/          # Dependency injection and decorators
  main/            # Lambda entry points and HTTP adapters
  shared/          # Configuration, saga and shared utilities
sls/
  config/          # Environment variables and IAM configuration
  functions/       # Lambda functions and API routes
  resources/       # Cognito, DynamoDB, S3, CloudFront and domain resources
scripts/           # Development examples
serverless.yml     # Service and AWS infrastructure configuration
```

## Getting started

### Local development checks

Use Node.js 24 (matching the configured Lambda runtime) and pnpm 10.

```bash
git clone https://github.com/Luckers1/foodiary-JStack.git
cd foodiary-JStack
pnpm install --frozen-lockfile
pnpm typecheck
```

The repository also includes a React Email preview command:

```bash
pnpm dev:email
```

These are the scripts declared in [package.json](package.json). The API itself depends on AWS services; running the type checker does not start a standalone HTTP server or validate AWS infrastructure.

### Cloud configuration

A cloud deployment requires an AWS account, appropriate permissions, a configured Serverless Framework CLI/account, and an Amazon SES sending identity.

Review [serverless.yml](serverless.yml) and [.env.example](.env.example) before deploying. The sample file lists deployment settings for Cognito email, optional API and CDN domains, and related DNS/certificate configuration. Cognito client credentials, the DynamoDB table name, and the meal bucket name are supplied to the functions through the infrastructure configuration.

Use your own cloud account and configuration. Do not commit credentials, real environment files, or personal data. Deployment can incur AWS costs; review the resource definitions, IAM policies, environment variables, and resource retention settings before provisioning or removing a stack.

## Current scope and limitations

- The upload workflow creates a meal record in the uploading state and returns an upload signature. Although the domain model defines later processing states, the repository does not yet implement the complete background processor that extracts meal information from uploaded media.
- No standalone web or mobile frontend is included in this repository.
- Automated test coverage and deployment verification are not established by the current repository. The documented type-check command is not a claim that it has passed.
- This is a learning project, not a production or clinical nutrition service.

## Acknowledgments

Built as part of the JStack learning experience, created by Mateus Silva. This repository documents my practical implementation and the engineering concepts explored during the training.
