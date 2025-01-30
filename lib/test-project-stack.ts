import * as cdk from 'aws-cdk-lib';
import * as lambdanodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';
import { Table, AttributeType } from 'aws-cdk-lib/aws-dynamodb';

// import * as sqs from 'aws-cdk-lib/aws-sqs';

export class TestProjectStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Create a DynamoDB table for sessions
    const sessionsTable = new Table(this, 'SessionsTable', {
      tableName: 'sessions',
      partitionKey: {
        name: 'sessionId',
        type: AttributeType.STRING
      },
      timeToLiveAttribute: 'expiresAt',
      billingMode: cdk.aws_dynamodb.BillingMode.PAY_PER_REQUEST,
    });

    // Add GSI for userId to enable querying sessions by user
    sessionsTable.addGlobalSecondaryIndex({
      indexName: 'userIdIndex',
      partitionKey: {
        name: 'userId',
        type: AttributeType.STRING
      },
      projectionType: cdk.aws_dynamodb.ProjectionType.ALL
    });

    // Create a DynamoDB table for the bag
    const bagTable = new Table(this, 'BagTable', {
      tableName: 'bag',
      partitionKey: {
        name: 'bagId',
        type: AttributeType.STRING
      },
      billingMode: cdk.aws_dynamodb.BillingMode.PAY_PER_REQUEST,
    });

    // Define the Lambda function
    const addToBagFunction = new lambdanodejs.NodejsFunction(this, 'AddToBagFunction', {
      entry: 'packages/backend/src/addToBag/index.ts',
      bundling: {
        externalModules: ['aws-sdk'],
      },
    });

    // Define the Get Bag Lambda function
    const getBagFunction = new lambdanodejs.NodejsFunction(this, 'GetBagFunction', {
      entry: 'packages/backend/src/getBag/index.ts',
      bundling: {
        externalModules: ['aws-sdk'],
      },
    });

    // Grant permissions to the Lambda functions
    bagTable.grantReadWriteData(addToBagFunction);
    bagTable.grantReadWriteData(getBagFunction);

    // Define session management Lambda functions
    const loginFunction = new lambdanodejs.NodejsFunction(this, 'LoginFunction', {
      entry: 'packages/backend/src/auth/login.ts',
      bundling: {
        externalModules: ['aws-sdk'],
      },
      environment: {
        SESSIONS_TABLE: sessionsTable.tableName,
      },
    });

    const verifySessionFunction = new lambdanodejs.NodejsFunction(this, 'VerifySessionFunction', {
      entry: 'packages/backend/src/auth/verifySession.ts',
      bundling: {
        externalModules: ['aws-sdk'],
      },
      environment: {
        SESSIONS_TABLE: sessionsTable.tableName,
      },
    });

    const logoutFunction = new lambdanodejs.NodejsFunction(this, 'LogoutFunction', {
      entry: 'packages/backend/src/auth/logout.ts',
      bundling: {
        externalModules: ['aws-sdk'],
      },
      environment: {
        SESSIONS_TABLE: sessionsTable.tableName,
      },
    });

    const createGuestSessionFunction = new lambdanodejs.NodejsFunction(this, 'CreateGuestSessionFunction', {
      entry: 'packages/backend/src/auth/createGuestSession.ts',
      bundling: {
        externalModules: ['aws-sdk'],
      },
      environment: {
        SESSIONS_TABLE: sessionsTable.tableName,
      },
    });

    // Grant permissions to the session management Lambda functions
    sessionsTable.grantReadWriteData(loginFunction);
    sessionsTable.grantReadData(verifySessionFunction);
    sessionsTable.grantReadWriteData(logoutFunction);
    sessionsTable.grantReadWriteData(createGuestSessionFunction);

    // Create an API Gateway REST API
    const api = new apigateway.RestApi(this, 'AddToBagApi', {
      restApiName: 'AddToBag Service',
      description: 'This service handles adding products to the bag.',
    });

    // Integrate the Lambda function with the API Gateway
    const addToBagIntegration = new apigateway.LambdaIntegration(addToBagFunction);

    // Integrate the Get Bag Lambda function with the API Gateway
    const getBagIntegration = new apigateway.LambdaIntegration(getBagFunction);

    // Create a resource and method for the API
    const addToBagResource = api.root.addResource('addToBag');
    addToBagResource.addMethod('POST', addToBagIntegration, {
      authorizationType: apigateway.AuthorizationType.NONE,
    });

    // Create a resource and method for the Get Bag API
    const getBagResource = api.root.addResource('getBag');
    getBagResource.addMethod('GET', getBagIntegration);

    // Create API Gateway endpoints for session management
    const authResource = api.root.addResource('auth');
    
    const loginResource = authResource.addResource('login');
    loginResource.addMethod('POST', new apigateway.LambdaIntegration(loginFunction), {
      authorizationType: apigateway.AuthorizationType.NONE,
    });

    const createGuestSessionResource = authResource.addResource('guest');
    createGuestSessionResource.addMethod('POST', new apigateway.LambdaIntegration(createGuestSessionFunction), {
      authorizationType: apigateway.AuthorizationType.NONE,
    });

    const verifySessionResource = authResource.addResource('verify-session');
    verifySessionResource.addMethod('GET', new apigateway.LambdaIntegration(verifySessionFunction), {
      authorizationType: apigateway.AuthorizationType.NONE,
    });

    const logoutResource = authResource.addResource('logout');
    logoutResource.addMethod('POST', new apigateway.LambdaIntegration(logoutFunction), {
      authorizationType: apigateway.AuthorizationType.NONE,
    });

    // Add CORS options
    addToBagResource.addCorsPreflight({
      allowOrigins: ['http://localhost:5173', 'http://127.0.0.1:5173'],
      allowMethods: ['OPTIONS', 'POST'], // Allow OPTIONS and POST methods
    });

    getBagResource.addCorsPreflight({
      allowOrigins: ['http://localhost:5173', 'http://127.0.0.1:5173'],
      allowMethods: ['OPTIONS', 'GET'], // Allow OPTIONS and GET methods
    });

    // Add CORS for auth endpoints
    [loginResource, verifySessionResource, logoutResource, createGuestSessionResource].forEach(resource => {
      resource.addCorsPreflight({
        allowOrigins: ['http://localhost:5173', 'http://127.0.0.1:5173'],
        allowMethods: ['OPTIONS', 'GET', 'POST'],
        allowHeaders: ['Content-Type', 'Authorization'],
      });
    });

    // Output the API Gateway URL
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'The URL of the AddToBag API',
    });

    // Create the Lambda function for createCheckoutSession
    const createCheckoutSessionLambda = new lambdanodejs.NodejsFunction(this, 'CreateCheckoutSessionFunction', {
      entry: 'packages/backend/src/createCheckoutSession/index.ts', // path to the Lambda function code
      handler: 'handler',
      runtime: cdk.aws_lambda.Runtime.NODEJS_18_X,
      environment: {
        STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '', // Ensure you set this environment variable
      },
    });

    // Grant permission to the checkout Lambda function to access SSM Parameter Store
    createCheckoutSessionLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['ssm:GetParameter'],
      resources: ['arn:aws:ssm:*:*:parameter/cozyourspecial/stripe/secretKey'],
    }));

    const checkoutIntegration = new apigateway.LambdaIntegration(createCheckoutSessionLambda);

    const checkoutResource = api.root.addResource('create-checkout-session');
    checkoutResource.addMethod('POST', checkoutIntegration);

    // example resource
    // const queue = new sqs.Queue(this, 'TestProjectQueue', {
    //   visibilityTimeout: cdk.Duration.seconds(300)
    // });

    checkoutResource.addCorsPreflight({
      allowOrigins: ['http://localhost:5173', 'http://127.0.0.1:5173'],
      allowMethods: ['OPTIONS', 'POST'], // Allow OPTIONS and POST methods
    });
    
  }
}
