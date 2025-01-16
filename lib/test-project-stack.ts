import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';
// import * as sqs from 'aws-cdk-lib/aws-sqs';

export class TestProjectStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // The code that defines your stack goes here

    // Define the Lambda function
    const addToBagFunction = new lambda.Function(this, 'AddToBagFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'addToBag.handler',
      code: lambda.Code.fromAsset('packages/backend/src'),
      environment: {
        // Add any necessary environment variables here
      },
    });

    // Create an API Gateway REST API
    const api = new apigateway.RestApi(this, 'AddToBagApi', {
      restApiName: 'AddToBag Service',
      description: 'This service handles adding products to the bag.',
    });

    // Integrate the Lambda function with the API Gateway
    const addToBagIntegration = new apigateway.LambdaIntegration(addToBagFunction);

    // Create a resource and method for the API
    const addToBagResource = api.root.addResource('addToBag');
    addToBagResource.addMethod('POST', addToBagIntegration);

    // Output the API Gateway URL
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'The URL of the AddToBag API',
    });

    // example resource
    // const queue = new sqs.Queue(this, 'TestProjectQueue', {
    //   visibilityTimeout: cdk.Duration.seconds(300)
    // });

    
  }
}
