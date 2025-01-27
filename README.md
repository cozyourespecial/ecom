# Welcome to your CDK TypeScript project

This is a blank project for CDK development with TypeScript.

The `cdk.json` file tells the CDK Toolkit how to execute your app.

## Useful commands

* `npm run build`   compile typescript to js
* `npm run watch`   watch for changes and compile
* `npm run test`    perform the jest unit tests
* `npx cdk deploy`  deploy this stack to your default AWS account/region
* `npx cdk diff`    compare deployed stack with current state
* `npx cdk synth`   emits the synthesized CloudFormation template

## Project Overview

This project is a web application that allows users to shop online, manage their shopping bag, and process payments using Stripe. The backend is built using AWS Lambda and DynamoDB, while the frontend is developed using React and React Bootstrap.

## Backend

### Key Components

- **AWS Lambda Functions**:
  - **Create Checkout Session**: Handles the creation of Stripe checkout sessions.
  - **Add to Bag**: Manages adding products to a shopping bag stored in DynamoDB with optimistic locking.

- **DynamoDB**: Stores shopping bag data, including product lines and a version attribute for optimistic locking.

- **AWS SDK**: Utilized for interacting with AWS services like DynamoDB and SSM.

### Security

- Sensitive information, such as the Stripe secret key, is securely retrieved from AWS Systems Manager Parameter Store.

## Frontend

### Key Components

- **React Components**:
  - **CheckoutPage**: Manages the checkout process.
  - **BagPage**: Displays the contents of the shopping bag with quantity adjustments.
  - **SuccessPage**: Displays a confirmation message after a successful order.

- **State Management**: Context API is used to manage the shopping bag state across components.

## Deployment

- The backend is deployed using AWS Lambda and API Gateway.
- The frontend can be deployed on any static hosting service that supports React applications.

## Diagram

![Project Architecture](./diagrams/project-architecture.drawio)

This diagram provides a visual representation of the project architecture, showing the interactions between the frontend, API Gateway, backend Lambda functions, and AWS services.
