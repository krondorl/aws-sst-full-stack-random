/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "sst-random-number",
      home: "aws",
      removal: "remove",
    };
  },

  async run() {
    // Network
    const vpc = new sst.aws.Vpc("MyVpc");

    // ECS cluster
    const cluster = new sst.aws.Cluster("MyCluster", {
      vpc,
    });

    // ECS Fargate service
    const service = new sst.aws.Service("RandomService", {
      cluster,

      cpu: "0.25 vCPU",
      memory: "0.5 GB",

      image: {
        context: "./api",
        dockerfile: "Dockerfile",
      },

      serviceRegistry: {
        port: 3000,
      },
    });

    // HTTPS API Gateway
    const api = new sst.aws.ApiGatewayV2("RandomApi", {
      vpc,

      cors: {
        allowOrigins: ["*"],
        allowMethods: ["GET"],
      },
    });

    api.routePrivate("GET /random", service.nodes.cloudmapService.arn);

    // S3 + CloudFront
    const web = new sst.aws.StaticSite("Web", {
      path: "./web",

      build: {
        command: "npm run build",
        output: "dist",
      },

      environment: {
        VITE_API_URL: api.url,
      },
    });

    // Deployment outputs
    return {
      frontend: web.url,
      api: api.url,
    };
  },
});
