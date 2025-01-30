import * as cdk from 'aws-cdk-lib';
import * as lambdanodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export interface CheckoutConstructProps {
  api: apigateway.RestApi;
}

export class CheckoutConstruct extends Construct {
  constructor(scope: Construct, id: string, props: CheckoutConstructProps) {
    super(scope, id);

    // Create Lambda function
    const createCheckoutSessionLambda = new lambdanodejs.NodejsFunction(this, 'CreateCheckoutSessionFunction', {
      entry: 'packages/backend/src/createCheckoutSession/index.ts',
      handler: 'handler',
      runtime: cdk.aws_lambda.Runtime.NODEJS_18_X,
      environment: {
        STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
      },
    });

    // Grant SSM permissions
    createCheckoutSessionLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['ssm:GetParameter'],
      resources: ['arn:aws:ssm:*:*:parameter/cozyourspecial/stripe/secretKey'],
    }));

    // Create API endpoint
    const checkoutResource = props.api.root.addResource('checkout');
    const createSessionResource = checkoutResource.addResource('create-session');
    
    createSessionResource.addMethod('POST', new apigateway.LambdaIntegration(createCheckoutSessionLambda), {
      authorizationType: apigateway.AuthorizationType.NONE,
    });

    // Add CORS
    createSessionResource.addCorsPreflight({
      allowOrigins: ['http://localhost:5173', 'http://127.0.0.1:5173'],
      allowMethods: ['OPTIONS', 'POST'],
      allowHeaders: ['Content-Type', 'Authorization'],
    });
  }
}
