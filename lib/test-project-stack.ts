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

    // The code that defines your stack goes here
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

    // Add CORS options
    addToBagResource.addCorsPreflight({
      allowOrigins: ['http://localhost:5173', 'http://127.0.0.1:5173'],
      allowMethods: ['OPTIONS', 'POST'], // Allow OPTIONS and POST methods
    });

    getBagResource.addCorsPreflight({
      allowOrigins: ['http://localhost:5173', 'http://127.0.0.1:5173'],
      allowMethods: ['OPTIONS', 'GET'], // Allow OPTIONS and GET methods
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
