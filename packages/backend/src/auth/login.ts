import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcryptjs';

const ddbClient = new DynamoDBClient({});
const ddbDocClient = DynamoDBDocumentClient.from(ddbClient);

const SESSION_DURATION = 24 * 60 * 60; // 24 hours in seconds

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    if (!event.body) {
      return {
        statusCode: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Credentials': true,
        },
        body: JSON.stringify({ message: 'Missing request body' })
      };
    }

    const { email, password } = JSON.parse(event.body);

    // Get user from DynamoDB
    const userResponse = await ddbDocClient.send(new GetCommand({
      TableName: process.env.USERS_TABLE,
      Key: { email }
    }));

    const user = userResponse.Item;

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return {
        statusCode: 401,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Credentials': true,
        },
        body: JSON.stringify({ message: 'Invalid credentials' })
      };
    }

    const sessionId = uuidv4();
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = now + SESSION_DURATION;

    // Create a new session in DynamoDB
    await ddbDocClient.send(new PutCommand({
      TableName: process.env.SESSIONS_TABLE,
      Item: {
        sessionId,
        userId: user.userId,
        email: user.email,
        name: user.name,
        createdAt: now,
        expiresAt,
        isGuest: false
      }
    }));

    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Credentials': true,
      },
      body: JSON.stringify({
        sessionId,
        user: {
          id: user.userId,
          email: user.email,
          name: user.name,
          isGuest: false,
          isEmailVerified: user.isEmailVerified
        },
        expiresAt
      })
    };
  } catch (error) {
    console.error('Error in login handler:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Credentials': true,
      },
      body: JSON.stringify({ message: 'Internal server error' })
    };
  }
};
