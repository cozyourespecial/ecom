import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcryptjs';
import * as z from 'zod';

const ddbClient = new DynamoDBClient({});
const ddbDocClient = DynamoDBDocumentClient.from(ddbClient);

// Input validation schema
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
});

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

    const data = JSON.parse(event.body);
    
    // Validate input
    const validationResult = registerSchema.safeParse(data);
    if (!validationResult.success) {
      return {
        statusCode: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Credentials': true,
        },
        body: JSON.stringify({ 
          message: 'Invalid input',
          errors: validationResult.error.errors 
        })
      };
    }

    const { email, password, name } = validationResult.data;

    // Check if user already exists
    const existingUser = await ddbDocClient.send(new GetCommand({
      TableName: process.env.USERS_TABLE,
      Key: { email }
    }));

    if (existingUser.Item) {
      return {
        statusCode: 409,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Credentials': true,
        },
        body: JSON.stringify({ message: 'User already exists' })
      };
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const userId = uuidv4();
    const now = new Date().toISOString();

    const user = {
      userId,
      email,
      name,
      passwordHash: hashedPassword,
      createdAt: now,
      updatedAt: now,
      isGuest: false,
      isEmailVerified: false
    };

    await ddbDocClient.send(new PutCommand({
      TableName: process.env.USERS_TABLE,
      Item: user,
      ConditionExpression: 'attribute_not_exists(email)'
    }));

    // Create session for the new user
    const sessionId = uuidv4();
    const expiresAt = Math.floor(Date.now() / 1000) + (24 * 60 * 60); // 24 hours

    await ddbDocClient.send(new PutCommand({
      TableName: process.env.SESSIONS_TABLE,
      Item: {
        sessionId,
        userId,
        email,
        name,
        createdAt: Math.floor(Date.now() / 1000),
        expiresAt,
        isGuest: false
      }
    }));

    return {
      statusCode: 201,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Credentials': true,
      },
      body: JSON.stringify({
        sessionId,
        user: {
          id: userId,
          email,
          name,
          isGuest: false,
          isEmailVerified: false
        },
        expiresAt
      })
    };
  } catch (error) {
    console.error('Error in registration handler:', error);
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
