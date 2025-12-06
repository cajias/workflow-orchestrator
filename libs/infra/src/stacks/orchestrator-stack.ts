/**
 * Orchestrator Infrastructure Stack
 *
 * Defines AWS infrastructure for the workflow orchestrator:
 * - ECS Fargate for Temporal workers
 * - VPC with private subnets
 * - Secrets Manager for credentials
 */
import * as cdk from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as ecs from 'aws-cdk-lib/aws-ecs';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import { Construct } from 'constructs';

export interface OrchestratorStackProps extends cdk.StackProps {
  temporalAddress: string;
  temporalNamespace: string;
  workerCount?: number;
  workerCpu?: number;
  workerMemory?: number;
}

interface SecretsConfig {
  anthropicApiKey: secretsmanager.Secret;
  githubToken: secretsmanager.Secret;
}

export class OrchestratorStack extends cdk.Stack {
  public readonly cluster: ecs.Cluster;
  public readonly workerService: ecs.FargateService;

  constructor(scope: Construct, id: string, props: OrchestratorStackProps) {
    super(scope, id, props);

    const vpc = this.createVpc();
    this.cluster = this.createCluster(vpc);
    const secrets = this.createSecrets();
    const taskDef = this.createTaskDefinition(props, secrets);
    this.workerService = this.createService(taskDef, props.workerCount ?? 2);
    this.createOutputs();
  }

  private createVpc(): ec2.Vpc {
    return new ec2.Vpc(this, 'OrchestratorVpc', {
      maxAzs: 2,
      natGateways: 1,
      subnetConfiguration: [
        { name: 'Public', subnetType: ec2.SubnetType.PUBLIC, cidrMask: 24 },
        { name: 'Private', subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS, cidrMask: 24 },
      ],
    });
  }

  private createCluster(vpc: ec2.Vpc): ecs.Cluster {
    return new ecs.Cluster(this, 'OrchestratorCluster', {
      vpc,
      containerInsightsV2: ecs.ContainerInsights.ENABLED,
    });
  }

  private createSecrets(): SecretsConfig {
    return {
      anthropicApiKey: new secretsmanager.Secret(this, 'AnthropicApiKey', {
        secretName: 'orchestrator/anthropic-api-key',
        description: 'Anthropic API key for Claude',
      }),
      githubToken: new secretsmanager.Secret(this, 'GitHubToken', {
        secretName: 'orchestrator/github-token',
        description: 'GitHub token for repository access',
      }),
    };
  }

  private createTaskDefinition(
    props: OrchestratorStackProps,
    secrets: SecretsConfig
  ): ecs.FargateTaskDefinition {
    const taskDef = new ecs.FargateTaskDefinition(this, 'WorkerTaskDef', {
      memoryLimitMiB: props.workerMemory ?? 1024,
      cpu: props.workerCpu ?? 512,
    });

    const logGroup = new logs.LogGroup(this, 'WorkerLogs', {
      logGroupName: '/orchestrator/worker',
      retention: logs.RetentionDays.TWO_WEEKS,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    taskDef.addContainer('Worker', {
      image: ecs.ContainerImage.fromAsset('../../../apps/orchestrator'),
      logging: ecs.LogDrivers.awsLogs({ logGroup, streamPrefix: 'worker' }),
      environment: {
        TEMPORAL_ADDRESS: props.temporalAddress,
        TEMPORAL_NAMESPACE: props.temporalNamespace,
        TEMPORAL_TASK_QUEUE: 'workflow-orchestrator-queue',
      },
      secrets: {
        ANTHROPIC_API_KEY: ecs.Secret.fromSecretsManager(secrets.anthropicApiKey),
        GITHUB_TOKEN: ecs.Secret.fromSecretsManager(secrets.githubToken),
      },
    });

    return taskDef;
  }

  private createService(taskDef: ecs.FargateTaskDefinition, count: number): ecs.FargateService {
    return new ecs.FargateService(this, 'WorkerService', {
      cluster: this.cluster,
      taskDefinition: taskDef,
      desiredCount: count,
      vpcSubnets: { subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS },
      circuitBreaker: { enable: true, rollback: true },
    });
  }

  private createOutputs(): void {
    new cdk.CfnOutput(this, 'ClusterArn', {
      value: this.cluster.clusterArn,
      description: 'ECS Cluster ARN',
    });
    new cdk.CfnOutput(this, 'ServiceArn', {
      value: this.workerService.serviceArn,
      description: 'Worker Service ARN',
    });
  }
}
