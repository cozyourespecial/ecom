import * as cdk from 'aws-cdk-lib';
import * as lambdanodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';
import { Table, AttributeType } from 'aws-cdk-lib/aws-dynamodb';

export interface ShoppingBagConstructProps {
  api: apigateway.RestApi;
}

export class ShoppingBagConstruct extends Construct {
  public readonly bagTable: Table;

  constructor(scope: Construct, id: string, props: ShoppingBagConstructProps) {
    super(scope, id);

    // Create DynamoDB table for shopping bag
    this.bagTable = new Table(this, 'BagTable', {
      tableName: 'bag',
      partitionKey: {
        name: 'bagId',
        type: AttributeType.STRING
      },
      billingMode: cdk.aws_dynamodb.BillingMode.PAY_PER_REQUEST,
    });

    // Create Lambda functions
    const addToBagFunction = new lambdanodejs.NodejsFunction(this, 'AddToBagFunction', {
      entry: 'packages/backend/src/addToBag/index.ts',
      bundling: {
        externalModules: ['aws-sdk'],
      },
      environment: {
        BAG_TABLE: this.bagTable.tableName,
      },
    });

    const getBagFunction = new lambdanodejs.NodejsFunction(this, 'GetBagFunction', {
      entry: 'packages/backend/src/getBag/index.ts',
      bundling: {
        externalModules: ['aws-sdk'],
      },
      environment: {
        BAG_TABLE: this.bagTable.tableName,
      },
    });

    // Grant permissions
    this.bagTable.grantReadWriteData(addToBagFunction);
    this.bagTable.grantReadWriteData(getBagFunction);

    // Create API endpoints
    const addToBagResource = props.api.root.addResource('addToBag');
    addToBagResource.addMethod('POST', new apigateway.LambdaIntegration(addToBagFunction), {
      authorizationType: apigateway.AuthorizationType.NONE,
    });

    const getBagResource = props.api.root.addResource('getBag');
    getBagResource.addMethod('GET', new apigateway.LambdaIntegration(getBagFunction));

    // Add CORS
    [addToBagResource, getBagResource].forEach(resource => {
      resource.addCorsPreflight({
        allowOrigins: ['http://localhost:5173', 'http://127.0.0.1:5173'],
        allowMethods: ['OPTIONS', 'GET', 'POST'],
        allowHeaders: ['Content-Type', 'Authorization'],
      });
    });
  }
}
