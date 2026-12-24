![Architecture Diagram](docs/architecture-en.svg)

# AWS SST Full Stack Random

A full stack website hosted on AWS using SST, serving a random number on each GET request.

## ⚠️ Disclaimer

This project deploys infrastructure to your AWS account.  
**You are fully responsible for any costs incurred.**

Please review all AWS resources created by this project before deploying. Running services like **S3**, **CloudFront**, or other AWS components may result in **ongoing charges**, especially if deployed in a production stage or left running.

The author of this repository **does not take responsibility** for any unexpected charges or misuse.

To avoid ongoing costs, make sure to **remove all deployed resources** using:

```bash
npx sst remove
```

## Tech Stack

- SST (Serverless Stack)
- AWS S3 (Static site hosting)
- AWS CloudFront (CDN)
- AWS VPC
- AWS ECS cluster
- AWS Fargate service
- API Gateway
- HTML

## Dependencies

- [SST](https://www.npmjs.com/package/sst) (latest)
- Docker

## Features

- The **Generate number** button requests a random integer from 1 through 100 and displays the result or an error on the page.
- The Node.js API serves `GET /random` on port `3000`. Each request samples a number and returns JSON such as `{"number":42}` with `Cache-Control: no-store`.
- The HTML and JavaScript frontend is built with Vite and served from Amazon S3 through CloudFront. SST supplies the API URL to the frontend at build time through `VITE_API_URL`.
- Amazon API Gateway exposes the HTTPS endpoint and handles CORS for `GET` requests. It forwards requests over a VPC link to the containerized API on ECS Fargate, using AWS Cloud Map for service discovery.

## Installation

### Install dependencies

Use Node.js 26 with npm to match the API container's Node.js version. From the repository root, install the root and frontend dependencies using their lockfiles.

```bash
npm ci
npm ci --prefix web
```

### Deploy to AWS

Install the AWS CLI and start Docker with Linux containers enabled. Follow [Set Up IAM User and AWS CLI](#set-up-iam-user-and-aws-cli) to configure credentials with permission to deploy the SST stack. For a named AWS CLI profile, set `AWS_PROFILE` in the same terminal before running the commands.

From the repository root, verify your AWS identity and deploy the `production` stage.

```bash
aws sts get-caller-identity
npx sst deploy
```

SST prints `frontend` and `api` URLs when the deployment finishes. Open `frontend` in your browser and click **Generate number**, or append `/random` to the `api` URL to check the JSON response directly.

### Run the API locally

Start the API from the repository root. It uses Node.js built-ins, so this step works without Docker or AWS credentials.

```bash
node api/server.mjs
```

In a second terminal, call the API directly.

```bash
curl http://localhost:3000/random
```

### Run the frontend locally

The frontend defaults to `http://localhost:3000`, but browsers block requests from the Vite dev server to the standalone API because that API sends no CORS headers. To use the **Generate number** button locally, create `web/.env.local` and set `VITE_API_URL` to the deployed `api` URL without a trailing slash.

```dotenv
VITE_API_URL=https://YOUR_API_ID.execute-api.YOUR_REGION.amazonaws.com
```

Start Vite from the repository root and open the local URL it prints. Restart Vite after changing the environment file.

```bash
npm --prefix web run dev
```

## Set Up IAM User and AWS CLI

Please read these on how to set up user and CLI:

- [SST AWS Static Site Example](https://github.com/sst/sst/tree/dev/examples/aws-static-site)
- [SST Static Site Docs](https://sst.dev/docs/component/aws/static-site/)
- [SST Guide: Configure the AWS CLI](https://guide.sst.dev/chapters/configure-the-aws-cli.html)
- [SST Guide: Create an IAM User](https://guide.sst.dev/chapters/create-an-iam-user.html)
- [SST IAM Credentials](https://sst.dev/docs/iam-credentials/)

## Usage

## Commands at a Glance

### Install dependencies

```bash
npm install
cd web && npm install && cd ..
npx sst install
```

### Run the backend locally

```bash
node api/server.mjs
```

### Run the frontend locally

```bash
cd web
npm run dev
```

### Build the frontend

```bash
cd web
npm run build
```

### Build and run the Docker container

```bash
docker build -t random-api ./api
docker run --rm -p 3000:3000 random-api
```

### Deploy to AWS (PowerShell)

```powershell
$env:AWS_PROFILE = "sst"
npx sst deploy
```

### Deploy to AWS (Bash)

```bash
export AWS_PROFILE=sst
npx sst deploy
```

### Remove AWS infrastructure

```bash
npx sst remove
```

## 🚀 Deployment Info

This full setup generally takes **8–9 minutes**. Most of the time is spent waiting for CloudFront to propagate updates globally. No need to worry — this is normal for first-time or updated deployments.

## ✅ Good Practice

When you are finished testing the live production website, **use the remove script**. This way there are (probably) no costs on AWS.

## ✅ After deletion, double-check:

### Check for remaining AWS resources

Since you deleted the infrastructure to avoid billing, verify these services in the AWS Console:

| AWS service | What to check                 |
| ----------- | ----------------------------- |
| ECS         | Running services and tasks    |
| EC2         | NAT gateways and Elastic IPs  |
| ECR         | Stored container images       |
| S3          | Remaining buckets and objects |
| CloudFront  | Distributions                 |
| API Gateway | Remaining APIs and VPC Links  |
| CloudWatch  | Log groups                    |
| Billing     | Accumulated charges           |

SST retains its bootstrap and state resources even after sst remove. This is normal, although stored data and container images may incur small charges.

To confirm everything is gone and you're not billed:

## License

See [LICENSE](LICENSE) file.

## Links

- [SST](https://sst.dev/)
- [Amazon S3](https://aws.amazon.com/s3/)
- [Amazon Cloudfront](https://aws.amazon.com/cloudfront/)
- [Amazon ECS](https://aws.amazon.com/ecs/)
- [AWS](https://aws.amazon.com/)

## History

- **2026-12-21**: First working version.
