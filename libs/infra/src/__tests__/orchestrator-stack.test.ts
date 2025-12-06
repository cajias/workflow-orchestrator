/**
 * Integration tests for OrchestratorStack
 *
 * These tests verify that the CDK stack creates the expected AWS resources
 * with proper configurations using CDK assertions and snapshot testing.
 */
import * as cdk from 'aws-cdk-lib';
import { Template, Match } from 'aws-cdk-lib/assertions';

import { OrchestratorStack, OrchestratorStackProps } from '../stacks/orchestrator-stack';

// Mock the ContainerImage.fromAsset to avoid Docker build during tests
jest.mock('aws-cdk-lib/aws-ecs', () => {
  const actual = jest.requireActual<typeof import('aws-cdk-lib/aws-ecs')>('aws-cdk-lib/aws-ecs');
  return {
    ...actual,
    ContainerImage: {
      ...actual.ContainerImage,
      fromAsset: jest.fn((_path: string) => {
        // Return a mock registry image instead of trying to build from asset
        return actual.ContainerImage.fromRegistry('mock-registry/worker:latest');
      }),
    },
  };
});

describe('OrchestratorStack', () => {
  let app: cdk.App;
  let stack: OrchestratorStack;
  let template: Template;

  const defaultProps: OrchestratorStackProps = {
    temporalAddress: 'temporal.example.com:7233',
    temporalNamespace: 'default',
  };

  beforeEach(() => {
    app = new cdk.App();
  });

  describe('with default configuration', () => {
    beforeEach(() => {
      stack = new OrchestratorStack(app, 'TestStack', defaultProps);
      template = Template.fromStack(stack);
    });

    it('should create a VPC with correct configuration', () => {
      template.hasResourceProperties('AWS::EC2::VPC', {
        EnableDnsHostnames: true,
        EnableDnsSupport: true,
      });
    });

    it('should create public and private subnets', () => {
      // Public subnets
      template.hasResourceProperties('AWS::EC2::Subnet', {
        MapPublicIpOnLaunch: true,
      });

      // Private subnets
      template.hasResourceProperties('AWS::EC2::Subnet', {
        MapPublicIpOnLaunch: false,
      });
    });

    it('should create exactly one NAT Gateway', () => {
      template.resourceCountIs('AWS::EC2::NatGateway', 1);
    });

    it('should create an ECS Cluster with container insights enabled', () => {
      template.hasResourceProperties('AWS::ECS::Cluster', {
        ClusterSettings: [
          {
            Name: 'containerInsights',
            Value: 'enabled',
          },
        ],
      });
    });

    it('should create Secrets Manager secrets for API keys', () => {
      template.hasResourceProperties('AWS::SecretsManager::Secret', {
        Name: 'orchestrator/anthropic-api-key',
        Description: 'Anthropic API key for Claude',
      });

      template.hasResourceProperties('AWS::SecretsManager::Secret', {
        Name: 'orchestrator/github-token',
        Description: 'GitHub token for repository access',
      });
    });

    it('should create a Fargate task definition with default resources', () => {
      template.hasResourceProperties('AWS::ECS::TaskDefinition', {
        RequiresCompatibilities: ['FARGATE'],
        Cpu: '512',
        Memory: '1024',
        NetworkMode: 'awsvpc',
      });
    });

    it('should configure worker container with correct environment variables', () => {
      template.hasResourceProperties('AWS::ECS::TaskDefinition', {
        ContainerDefinitions: Match.arrayWith([
          Match.objectLike({
            Name: 'Worker',
            Environment: Match.arrayWith([
              { Name: 'TEMPORAL_ADDRESS', Value: 'temporal.example.com:7233' },
              { Name: 'TEMPORAL_NAMESPACE', Value: 'default' },
              { Name: 'TEMPORAL_TASK_QUEUE', Value: 'workflow-orchestrator-queue' },
            ]),
            Secrets: Match.arrayWith([
              Match.objectLike({
                Name: 'ANTHROPIC_API_KEY',
              }),
              Match.objectLike({
                Name: 'GITHUB_TOKEN',
              }),
            ]),
          }),
        ]),
      });
    });

    it('should create CloudWatch log group with correct retention', () => {
      template.hasResourceProperties('AWS::Logs::LogGroup', {
        LogGroupName: '/orchestrator/worker',
        RetentionInDays: 14,
      });
    });

    it('should create a Fargate service with default worker count', () => {
      template.hasResourceProperties('AWS::ECS::Service', {
        LaunchType: 'FARGATE',
        DesiredCount: 2,
        DeploymentConfiguration: {
          DeploymentCircuitBreaker: {
            Enable: true,
            Rollback: true,
          },
        },
      });
    });

    it('should deploy service in private subnets', () => {
      template.hasResourceProperties('AWS::ECS::Service', {
        NetworkConfiguration: {
          AwsvpcConfiguration: {
            AssignPublicIp: 'DISABLED',
            Subnets: Match.anyValue(),
          },
        },
      });
    });

    it('should create CloudFormation outputs', () => {
      template.hasOutput('ClusterArn', {
        Description: 'ECS Cluster ARN',
      });

      template.hasOutput('ServiceArn', {
        Description: 'Worker Service ARN',
      });
    });

    it('should match snapshot', () => {
      expect(template.toJSON()).toMatchSnapshot();
    });
  });

  describe('with custom configuration', () => {
    const customProps: OrchestratorStackProps = {
      temporalAddress: 'custom-temporal.local:7233',
      temporalNamespace: 'production',
      workerCount: 5,
      workerCpu: 1024,
      workerMemory: 2048,
    };

    beforeEach(() => {
      stack = new OrchestratorStack(app, 'CustomStack', customProps);
      template = Template.fromStack(stack);
    });

    it('should use custom Temporal configuration', () => {
      template.hasResourceProperties('AWS::ECS::TaskDefinition', {
        ContainerDefinitions: Match.arrayWith([
          Match.objectLike({
            Environment: Match.arrayWith([
              { Name: 'TEMPORAL_ADDRESS', Value: 'custom-temporal.local:7233' },
              { Name: 'TEMPORAL_NAMESPACE', Value: 'production' },
            ]),
          }),
        ]),
      });
    });

    it('should use custom worker resources', () => {
      template.hasResourceProperties('AWS::ECS::TaskDefinition', {
        Cpu: '1024',
        Memory: '2048',
      });
    });

    it('should use custom worker count', () => {
      template.hasResourceProperties('AWS::ECS::Service', {
        DesiredCount: 5,
      });
    });

    it('should match snapshot', () => {
      expect(template.toJSON()).toMatchSnapshot();
    });
  });

  describe('resource creation', () => {
    beforeEach(() => {
      stack = new OrchestratorStack(app, 'ResourceStack', defaultProps);
      template = Template.fromStack(stack);
    });

    it('should create exactly two secrets', () => {
      template.resourceCountIs('AWS::SecretsManager::Secret', 2);
    });

    it('should create one ECS cluster', () => {
      template.resourceCountIs('AWS::ECS::Cluster', 1);
    });

    it('should create one Fargate task definition', () => {
      template.resourceCountIs('AWS::ECS::TaskDefinition', 1);
    });

    it('should create one Fargate service', () => {
      template.resourceCountIs('AWS::ECS::Service', 1);
    });

    it('should create one log group', () => {
      template.resourceCountIs('AWS::Logs::LogGroup', 1);
    });
  });

  describe('public API', () => {
    beforeEach(() => {
      stack = new OrchestratorStack(app, 'ApiStack', defaultProps);
    });

    it('should expose cluster property', () => {
      expect(stack.cluster).toBeDefined();
      expect(stack.cluster.clusterName).toBeDefined();
    });

    it('should expose workerService property', () => {
      expect(stack.workerService).toBeDefined();
      expect(stack.workerService.serviceName).toBeDefined();
    });
  });

  describe('security configuration', () => {
    beforeEach(() => {
      stack = new OrchestratorStack(app, 'SecurityStack', defaultProps);
      template = Template.fromStack(stack);
    });

    it('should grant task read access to secrets', () => {
      template.hasResourceProperties('AWS::IAM::Policy', {
        PolicyDocument: {
          Statement: Match.arrayWith([
            Match.objectLike({
              Action: Match.arrayWith(['secretsmanager:GetSecretValue']),
              Effect: 'Allow',
            }),
          ]),
        },
      });
    });

    it('should have proper IAM role for task execution', () => {
      template.hasResourceProperties('AWS::IAM::Role', {
        AssumeRolePolicyDocument: {
          Statement: Match.arrayWith([
            Match.objectLike({
              Principal: {
                Service: 'ecs-tasks.amazonaws.com',
              },
            }),
          ]),
        },
      });
    });
  });

  describe('with minimal configuration', () => {
    it('should work with only required properties', () => {
      const minimalProps: OrchestratorStackProps = {
        temporalAddress: 'temporal.local:7233',
        temporalNamespace: 'test',
      };

      expect(() => {
        const minimalStack = new OrchestratorStack(app, 'MinimalStack', minimalProps);
        Template.fromStack(minimalStack);
      }).not.toThrow();
    });
  });

  describe('network isolation', () => {
    beforeEach(() => {
      stack = new OrchestratorStack(app, 'NetworkStack', defaultProps);
      template = Template.fromStack(stack);
    });

    it('should create VPC across 2 availability zones', () => {
      // VPC should span 2 AZs as configured
      const subnets = template.findResources('AWS::EC2::Subnet');
      const subnetCount = Object.keys(subnets).length;
      // 2 AZs * 2 subnet types (public + private) = 4 subnets
      expect(subnetCount).toBe(4);
    });

    it('should have internet gateway for public subnets', () => {
      template.resourceCountIs('AWS::EC2::InternetGateway', 1);
    });

    it('should have route tables configured', () => {
      // Should have route tables for both public and private subnets
      template.hasResourceProperties('AWS::EC2::RouteTable', {});
    });
  });
});
