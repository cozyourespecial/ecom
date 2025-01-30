import * as cdk from 'aws-cdk-lib';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';
import { AuthConstruct } from './constructs/auth-construct';
import { ShoppingBagConstruct } from './constructs/shopping-bag-construct';
import { CheckoutConstruct } from './constructs/checkout-construct';

export class TestProjectStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Create API Gateway REST API
    const api = new apigateway.RestApi(this, 'EcommerceApi', {
      restApiName: 'Ecommerce Service',
      description: 'This service handles all ecommerce functionality.',
      defaultCorsPreflightOptions: {
        allowOrigins: ['http://localhost:5173', 'http://127.0.0.1:5173'],
        allowMethods: ['OPTIONS', 'GET', 'POST'],
        allowHeaders: ['Content-Type', 'Authorization'],
      }
    });

    // Create constructs
    new AuthConstruct(this, 'Auth', { api });
    new ShoppingBagConstruct(this, 'ShoppingBag', { api });
    new CheckoutConstruct(this, 'Checkout', { api });

    // Output the API Gateway URL
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'The URL of the API Gateway',
    });
  }
}
