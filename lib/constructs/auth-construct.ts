import * as cdk from 'aws-cdk-lib';
import * as lambdanodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';
import { Table, AttributeType } from 'aws-cdk-lib/aws-dynamodb';

export interface AuthConstructProps {
  api: apigateway.RestApi;
}

export class AuthConstruct extends Construct {
  public readonly sessionsTable: Table;
  public readonly usersTable: Table;

  constructor(scope: Construct, id: string, props: AuthConstructProps) {
    super(scope, id);

    // Create DynamoDB table for users
    this.usersTable = new Table(this, 'UsersTable', {
      tableName: 'users',
      partitionKey: {
        name: 'email',
        type: AttributeType.STRING
      },
      billingMode: cdk.aws_dynamodb.BillingMode.PAY_PER_REQUEST,
    });

    // Add GSI for userId
    this.usersTable.addGlobalSecondaryIndex({
      indexName: 'userIdIndex',
      partitionKey: {
        name: 'userId',
        type: AttributeType.STRING
      },
      projectionType: cdk.aws_dynamodb.ProjectionType.ALL
    });

    // Create DynamoDB table for sessions
    this.sessionsTable = new Table(this, 'SessionsTable', {
      tableName: 'sessions',
      partitionKey: {
        name: 'sessionId',
        type: AttributeType.STRING
      },
      timeToLiveAttribute: 'expiresAt',
      billingMode: cdk.aws_dynamodb.BillingMode.PAY_PER_REQUEST,
    });

    // Add GSI for userId in sessions table
    this.sessionsTable.addGlobalSecondaryIndex({
      indexName: 'userIdIndex',
      partitionKey: {
        name: 'userId',
        type: AttributeType.STRING
      },
      projectionType: cdk.aws_dynamodb.ProjectionType.ALL
    });

    // Create Lambda functions
    const registerFunction = new lambdanodejs.NodejsFunction(this, 'RegisterFunction', {
      entry: 'packages/backend/src/auth/register.ts',
      bundling: {
        externalModules: ['aws-sdk'],
      },
      environment: {
        USERS_TABLE: this.usersTable.tableName,
        SESSIONS_TABLE: this.sessionsTable.tableName,
      },
    });

    const loginFunction = new lambdanodejs.NodejsFunction(this, 'LoginFunction', {
      entry: 'packages/backend/src/auth/login.ts',
      bundling: {
        externalModules: ['aws-sdk'],
      },
      environment: {
        USERS_TABLE: this.usersTable.tableName,
        SESSIONS_TABLE: this.sessionsTable.tableName,
      },
    });

    const verifySessionFunction = new lambdanodejs.NodejsFunction(this, 'VerifySessionFunction', {
      entry: 'packages/backend/src/auth/verifySession.ts',
      bundling: {
        externalModules: ['aws-sdk'],
      },
      environment: {
        SESSIONS_TABLE: this.sessionsTable.tableName,
      },
    });

    const logoutFunction = new lambdanodejs.NodejsFunction(this, 'LogoutFunction', {
      entry: 'packages/backend/src/auth/logout.ts',
      bundling: {
        externalModules: ['aws-sdk'],
      },
      environment: {
        SESSIONS_TABLE: this.sessionsTable.tableName,
      },
    });

    const createGuestSessionFunction = new lambdanodejs.NodejsFunction(this, 'CreateGuestSessionFunction', {
      entry: 'packages/backend/src/auth/createGuestSession.ts',
      bundling: {
        externalModules: ['aws-sdk'],
      },
      environment: {
        SESSIONS_TABLE: this.sessionsTable.tableName,
      },
    });

    // Grant permissions
    this.usersTable.grantReadWriteData(registerFunction);
    this.usersTable.grantReadData(loginFunction);
    this.sessionsTable.grantReadWriteData(registerFunction);
    this.sessionsTable.grantReadWriteData(loginFunction);
    this.sessionsTable.grantReadData(verifySessionFunction);
    this.sessionsTable.grantReadWriteData(logoutFunction);
    this.sessionsTable.grantReadWriteData(createGuestSessionFunction);

    // Create API endpoints
    const authResource = props.api.root.addResource('auth');
    
    const registerResource = authResource.addResource('register');
    registerResource.addMethod('POST', new apigateway.LambdaIntegration(registerFunction), {
      authorizationType: apigateway.AuthorizationType.NONE,
    });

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
  }
}
