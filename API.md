# API Reference <a name="API Reference" id="api-reference"></a>

## Constructs <a name="Constructs" id="Constructs"></a>

### EC2InstanceRunningScheduler <a name="EC2InstanceRunningScheduler" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduler"></a>

- *Implements:* constructs.IConstruct, constructs.IDependable

Provisions EventBridge Scheduler rules and a Durable Execution Lambda that start/stop tagged EC2 instances.

Each schedule invokes alias `live` with `Params` (`TagKey`, `TagValues`, `Mode`). The function uses
the Resource Groups Tagging API and EC2 APIs. A failed delivery is retried twice and only for
15 minutes, then sent to an SQS dead-letter queue created by this construct. Notification uses
{@link EC2InstanceRunningSchedulerProps.notification} (logs only when omitted).

Per-instance wait timeouts are configured via {@link EC2InstanceRunningSchedulerProps.resourceWait}
and enforced in the handler before the Durable execution timeout. Lambda memory, invoke timeout,
and map concurrency are set via {@link EC2InstanceRunningSchedulerProps.runtime}; Durable
execution timeout and history retention via {@link EC2InstanceRunningSchedulerProps.durable};
log retention via {@link EC2InstanceRunningSchedulerProps.logGroup}. Start/stop IAM is limited
to instances tagged as {@link ConstructResourceTagCriteria}. Optional CloudWatch failure
detection is available via {@link EC2InstanceRunningSchedulerProps.failureDetection}.
Optional Duration saturation alarms are available via {@link EC2InstanceRunningSchedulerProps.saturationDetection}.

#### Initializers <a name="Initializers" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduler.Initializer"></a>

```typescript
import { EC2InstanceRunningScheduler } from 'ec2-instance-running-scheduler'

new EC2InstanceRunningScheduler(scope: Construct, id: string, props: EC2InstanceRunningSchedulerProps)
```

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduler.Initializer.parameter.scope">scope</a></code> | <code>constructs.Construct</code> | - Parent construct. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduler.Initializer.parameter.id">id</a></code> | <code>string</code> | - Construct id. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduler.Initializer.parameter.props">props</a></code> | <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps">EC2InstanceRunningSchedulerProps</a></code> | - Target tags, schedules, optional notification channel, schedule enable flag, optional {@link ResourceWaitLimits}, {@link RunningSchedulerRuntimeProps}, {@link RunningSchedulerDurableProps}, {@link RunningSchedulerLogGroupProps}, optional {@link RunningSchedulerFailureDetectionProps}, and optional {@link RunningSchedulerSaturationDetectionProps}. |

---

##### `scope`<sup>Required</sup> <a name="scope" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduler.Initializer.parameter.scope"></a>

- *Type:* constructs.Construct

Parent construct.

---

##### `id`<sup>Required</sup> <a name="id" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduler.Initializer.parameter.id"></a>

- *Type:* string

Construct id.

---

##### `props`<sup>Required</sup> <a name="props" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduler.Initializer.parameter.props"></a>

- *Type:* <a href="#ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps">EC2InstanceRunningSchedulerProps</a>

Target tags, schedules, optional notification channel, schedule enable flag, optional {@link ResourceWaitLimits}, {@link RunningSchedulerRuntimeProps}, {@link RunningSchedulerDurableProps}, {@link RunningSchedulerLogGroupProps}, optional {@link RunningSchedulerFailureDetectionProps}, and optional {@link RunningSchedulerSaturationDetectionProps}.

---

#### Methods <a name="Methods" id="Methods"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduler.toString">toString</a></code> | Returns a string representation of this construct. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduler.with">with</a></code> | Applies one or more mixins to this construct. |

---

##### `toString` <a name="toString" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduler.toString"></a>

```typescript
public toString(): string
```

Returns a string representation of this construct.

##### `with` <a name="with" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduler.with"></a>

```typescript
public with(mixins: ...IMixin[]): IConstruct
```

Applies one or more mixins to this construct.

Mixins are applied in order. The list of constructs is captured at the
start of the call, so constructs added by a mixin will not be visited.
Use multiple `with()` calls if subsequent mixins should apply to added
constructs.

###### `mixins`<sup>Required</sup> <a name="mixins" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduler.with.parameter.mixins"></a>

- *Type:* ...constructs.IMixin[]

The mixins to apply.

---

#### Static Functions <a name="Static Functions" id="Static Functions"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduler.isConstruct">isConstruct</a></code> | Checks if `x` is a construct. |

---

##### `isConstruct` <a name="isConstruct" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduler.isConstruct"></a>

```typescript
import { EC2InstanceRunningScheduler } from 'ec2-instance-running-scheduler'

EC2InstanceRunningScheduler.isConstruct(x: any)
```

Checks if `x` is a construct.

Use this method instead of `instanceof` to properly detect `Construct`
instances, even when the construct library is symlinked.

Explanation: in JavaScript, multiple copies of the `constructs` library on
disk are seen as independent, completely different libraries. As a
consequence, the class `Construct` in each copy of the `constructs` library
is seen as a different class, and an instance of one class will not test as
`instanceof` the other class. `npm install` will not create installations
like this, but users may manually symlink construct libraries together or
use a monorepo tool: in those cases, multiple copies of the `constructs`
library can be accidentally installed, and `instanceof` will behave
unpredictably. It is safest to avoid using `instanceof`, and using
this type-testing method instead.

###### `x`<sup>Required</sup> <a name="x" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduler.isConstruct.parameter.x"></a>

- *Type:* any

Any object.

---

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduler.property.node">node</a></code> | <code>constructs.Node</code> | The tree node. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduler.property.failureDetection">failureDetection</a></code> | <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection">RunningSchedulerFailureDetection</a></code> | Failure detection alarms, when {@link EC2InstanceRunningSchedulerProps.failureDetection} is enabled. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduler.property.saturationDetection">saturationDetection</a></code> | <code>lambda-saturation-detector.LambdaSaturationDetector</code> | Saturation detection alarms, when {@link EC2InstanceRunningSchedulerProps.saturationDetection} is enabled. |

---

##### `node`<sup>Required</sup> <a name="node" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduler.property.node"></a>

```typescript
public readonly node: Node;
```

- *Type:* constructs.Node

The tree node.

---

##### `failureDetection`<sup>Optional</sup> <a name="failureDetection" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduler.property.failureDetection"></a>

```typescript
public readonly failureDetection: RunningSchedulerFailureDetection;
```

- *Type:* <a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection">RunningSchedulerFailureDetection</a>

Failure detection alarms, when {@link EC2InstanceRunningSchedulerProps.failureDetection} is enabled.

---

##### `saturationDetection`<sup>Optional</sup> <a name="saturationDetection" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduler.property.saturationDetection"></a>

```typescript
public readonly saturationDetection: LambdaSaturationDetector;
```

- *Type:* lambda-saturation-detector.LambdaSaturationDetector

Saturation detection alarms, when {@link EC2InstanceRunningSchedulerProps.saturationDetection} is enabled.

---


### EC2InstanceRunningScheduleStack <a name="EC2InstanceRunningScheduleStack" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack"></a>

- *Implements:* constructs.IConstruct, constructs.IDependable, aws-cdk-lib.ITaggable

CDK stack that deploys the EC2 instance running scheduler (EventBridge Scheduler + Durable Lambda).

Forwards the scheduler fields of {@link EC2InstanceRunningScheduleStackProps} to {@link EC2InstanceRunningScheduler}.

#### Initializers <a name="Initializers" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.Initializer"></a>

```typescript
import { EC2InstanceRunningScheduleStack } from 'ec2-instance-running-scheduler'

new EC2InstanceRunningScheduleStack(scope: Construct, id: string, props: EC2InstanceRunningScheduleStackProps)
```

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.Initializer.parameter.scope">scope</a></code> | <code>constructs.Construct</code> | - Parent construct or app. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.Initializer.parameter.id">id</a></code> | <code>string</code> | - Stack id. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.Initializer.parameter.props">props</a></code> | <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps">EC2InstanceRunningScheduleStackProps</a></code> | - Scheduler props plus standard stack props. |

---

##### `scope`<sup>Required</sup> <a name="scope" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.Initializer.parameter.scope"></a>

- *Type:* constructs.Construct

Parent construct or app.

---

##### `id`<sup>Required</sup> <a name="id" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.Initializer.parameter.id"></a>

- *Type:* string

Stack id.

---

##### `props`<sup>Required</sup> <a name="props" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.Initializer.parameter.props"></a>

- *Type:* <a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps">EC2InstanceRunningScheduleStackProps</a>

Scheduler props plus standard stack props.

---

#### Methods <a name="Methods" id="Methods"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.toString">toString</a></code> | Returns a string representation of this construct. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.with">with</a></code> | Applies one or more mixins to this construct. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addDependency">addDependency</a></code> | Add a dependency between this stack and another stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addMetadata">addMetadata</a></code> | Adds an arbitrary key-value pair, with information you want to record about the stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addStackTag">addStackTag</a></code> | Configure a stack tag. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addTransform">addTransform</a></code> | Add a Transform to this stack. A Transform is a macro that AWS CloudFormation uses to process your template. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.exportStringListValue">exportStringListValue</a></code> | Create a CloudFormation Export for a string list value. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.exportValue">exportValue</a></code> | Create a CloudFormation Export for a string value. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.formatArn">formatArn</a></code> | Creates an ARN from components. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.getLogicalId">getLogicalId</a></code> | Allocates a stack-unique CloudFormation-compatible logical identity for a specific resource. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.regionalFact">regionalFact</a></code> | Look up a fact value for the given fact for the region of this stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.removeStackTag">removeStackTag</a></code> | Remove a stack tag. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.renameLogicalId">renameLogicalId</a></code> | Rename a generated logical identities. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.reportMissingContextKey">reportMissingContextKey</a></code> | Indicate that a context key was expected. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.resolve">resolve</a></code> | Resolve a tokenized value in the context of the current stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.splitArn">splitArn</a></code> | Splits the provided ARN into its components. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.toJsonString">toJsonString</a></code> | Convert an object, potentially containing tokens, to a JSON string. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.toYamlString">toYamlString</a></code> | Convert an object, potentially containing tokens, to a YAML string. |

---

##### `toString` <a name="toString" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.toString"></a>

```typescript
public toString(): string
```

Returns a string representation of this construct.

##### `with` <a name="with" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.with"></a>

```typescript
public with(mixins: ...IMixin[]): IConstruct
```

Applies one or more mixins to this construct.

Mixins are applied in order. The list of constructs is captured at the
start of the call, so constructs added by a mixin will not be visited.
Use multiple `with()` calls if subsequent mixins should apply to added
constructs.

###### `mixins`<sup>Required</sup> <a name="mixins" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.with.parameter.mixins"></a>

- *Type:* ...constructs.IMixin[]

The mixins to apply.

---

##### `addDependency` <a name="addDependency" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addDependency"></a>

```typescript
public addDependency(target: Stack, reason?: string): void
```

Add a dependency between this stack and another stack.

This can be used to define dependencies between any two stacks within an
app, and also supports nested stacks.

###### `target`<sup>Required</sup> <a name="target" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addDependency.parameter.target"></a>

- *Type:* aws-cdk-lib.Stack

---

###### `reason`<sup>Optional</sup> <a name="reason" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addDependency.parameter.reason"></a>

- *Type:* string

---

##### `addMetadata` <a name="addMetadata" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addMetadata"></a>

```typescript
public addMetadata(key: string, value: any): void
```

Adds an arbitrary key-value pair, with information you want to record about the stack.

These get translated to the Metadata section of the generated template.

> [https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/metadata-section-structure.html](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/metadata-section-structure.html)

###### `key`<sup>Required</sup> <a name="key" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addMetadata.parameter.key"></a>

- *Type:* string

---

###### `value`<sup>Required</sup> <a name="value" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addMetadata.parameter.value"></a>

- *Type:* any

---

##### `addStackTag` <a name="addStackTag" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addStackTag"></a>

```typescript
public addStackTag(tagName: string, tagValue: string): void
```

Configure a stack tag.

At deploy time, CloudFormation will automatically apply all stack tags to all resources in the stack.

###### `tagName`<sup>Required</sup> <a name="tagName" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addStackTag.parameter.tagName"></a>

- *Type:* string

---

###### `tagValue`<sup>Required</sup> <a name="tagValue" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addStackTag.parameter.tagValue"></a>

- *Type:* string

---

##### `addTransform` <a name="addTransform" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addTransform"></a>

```typescript
public addTransform(transform: string): void
```

Add a Transform to this stack. A Transform is a macro that AWS CloudFormation uses to process your template.

Duplicate values are removed when stack is synthesized.

> [https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/transform-section-structure.html](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/transform-section-structure.html)

*Example*

```typescript
declare const stack: Stack;

stack.addTransform('AWS::Serverless-2016-10-31')
```


###### `transform`<sup>Required</sup> <a name="transform" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.addTransform.parameter.transform"></a>

- *Type:* string

The transform to add.

---

##### `exportStringListValue` <a name="exportStringListValue" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.exportStringListValue"></a>

```typescript
public exportStringListValue(exportedValue: any, options?: ExportValueOptions): string[]
```

Create a CloudFormation Export for a string list value.

Returns a string list representing the corresponding `Fn.importValue()`
expression for this Export. The export expression is automatically wrapped with an
`Fn::Join` and the import value with an `Fn::Split`, since CloudFormation can only
export strings. You can control the name for the export by passing the `name` option.

If you don't supply a value for `name`, the value you're exporting must be
a Resource attribute (for example: `bucket.bucketName`) and it will be
given the same name as the automatic cross-stack reference that would be created
if you used the attribute in another Stack.

One of the uses for this method is to *remove* the relationship between
two Stacks established by automatic cross-stack references. It will
temporarily ensure that the CloudFormation Export still exists while you
remove the reference from the consuming stack. After that, you can remove
the resource and the manual export.

See `exportValue` for an example of this process.

###### `exportedValue`<sup>Required</sup> <a name="exportedValue" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.exportStringListValue.parameter.exportedValue"></a>

- *Type:* any

---

###### `options`<sup>Optional</sup> <a name="options" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.exportStringListValue.parameter.options"></a>

- *Type:* aws-cdk-lib.ExportValueOptions

---

##### `exportValue` <a name="exportValue" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.exportValue"></a>

```typescript
public exportValue(exportedValue: any, options?: ExportValueOptions): string
```

Create a CloudFormation Export for a string value.

Returns a string representing the corresponding `Fn.importValue()`
expression for this Export. You can control the name for the export by
passing the `name` option.

If you don't supply a value for `name`, the value you're exporting must be
a Resource attribute (for example: `bucket.bucketName`) and it will be
given the same name as the automatic cross-stack reference that would be created
if you used the attribute in another Stack.

One of the uses for this method is to *remove* the relationship between
two Stacks established by automatic cross-stack references. It will
temporarily ensure that the CloudFormation Export still exists while you
remove the reference from the consuming stack. After that, you can remove
the resource and the manual export.

Here is how the process works. Let's say there are two stacks,
`producerStack` and `consumerStack`, and `producerStack` has a bucket
called `bucket`, which is referenced by `consumerStack` (perhaps because
an AWS Lambda Function writes into it, or something like that).

It is not safe to remove `producerStack.bucket` because as the bucket is being
deleted, `consumerStack` might still be using it.

Instead, the process takes two deployments:

**Deployment 1: break the relationship**:

- Make sure `consumerStack` no longer references `bucket.bucketName` (maybe the consumer
  stack now uses its own bucket, or it writes to an AWS DynamoDB table, or maybe you just
  remove the Lambda Function altogether).
- In the `ProducerStack` class, call `this.exportValue(this.bucket.bucketName)`. This
  will make sure the CloudFormation Export continues to exist while the relationship
  between the two stacks is being broken.
- Deploy (this will effectively only change the `consumerStack`, but it's safe to deploy both).

**Deployment 2: remove the bucket resource**:

- You are now free to remove the `bucket` resource from `producerStack`.
- Don't forget to remove the `exportValue()` call as well.
- Deploy again (this time only the `producerStack` will be changed -- the bucket will be deleted).

###### `exportedValue`<sup>Required</sup> <a name="exportedValue" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.exportValue.parameter.exportedValue"></a>

- *Type:* any

---

###### `options`<sup>Optional</sup> <a name="options" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.exportValue.parameter.options"></a>

- *Type:* aws-cdk-lib.ExportValueOptions

---

##### `formatArn` <a name="formatArn" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.formatArn"></a>

```typescript
public formatArn(components: ArnComponents): string
```

Creates an ARN from components.

If `partition`, `region` or `account` are not specified, the stack's
partition, region and account will be used.

If any component is the empty string, an empty string will be inserted
into the generated ARN at the location that component corresponds to.

The ARN will be formatted as follows:

  arn:{partition}:{service}:{region}:{account}:{resource}{sep}{resource-name}

The required ARN pieces that are omitted will be taken from the stack that
the 'scope' is attached to. If all ARN pieces are supplied, the supplied scope
can be 'undefined'.

###### `components`<sup>Required</sup> <a name="components" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.formatArn.parameter.components"></a>

- *Type:* aws-cdk-lib.ArnComponents

---

##### `getLogicalId` <a name="getLogicalId" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.getLogicalId"></a>

```typescript
public getLogicalId(element: CfnElement): string
```

Allocates a stack-unique CloudFormation-compatible logical identity for a specific resource.

This method is called when a `CfnElement` is created and used to render the
initial logical identity of resources. Logical ID renames are applied at
this stage.

This method uses the protected method `allocateLogicalId` to render the
logical ID for an element. To modify the naming scheme, extend the `Stack`
class and override this method.

###### `element`<sup>Required</sup> <a name="element" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.getLogicalId.parameter.element"></a>

- *Type:* aws-cdk-lib.CfnElement

The CloudFormation element for which a logical identity is needed.

---

##### `regionalFact` <a name="regionalFact" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.regionalFact"></a>

```typescript
public regionalFact(factName: string, defaultValue?: string): string
```

Look up a fact value for the given fact for the region of this stack.

Will return a definite value only if the region of the current stack is resolved.
If not, a lookup map will be added to the stack and the lookup will be done at
CDK deployment time.

What regions will be included in the lookup map is controlled by the
`@aws-cdk/core:target-partitions` context value: it must be set to a list
of partitions, and only regions from the given partitions will be included.
If no such context key is set, all regions will be included.

This function is intended to be used by construct library authors. Application
builders can rely on the abstractions offered by construct libraries and do
not have to worry about regional facts.

If `defaultValue` is not given, it is an error if the fact is unknown for
the given region.

###### `factName`<sup>Required</sup> <a name="factName" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.regionalFact.parameter.factName"></a>

- *Type:* string

---

###### `defaultValue`<sup>Optional</sup> <a name="defaultValue" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.regionalFact.parameter.defaultValue"></a>

- *Type:* string

---

##### `removeStackTag` <a name="removeStackTag" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.removeStackTag"></a>

```typescript
public removeStackTag(tagName: string): void
```

Remove a stack tag.

At deploy time, CloudFormation will automatically apply all stack tags to all resources in the stack.

###### `tagName`<sup>Required</sup> <a name="tagName" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.removeStackTag.parameter.tagName"></a>

- *Type:* string

---

##### `renameLogicalId` <a name="renameLogicalId" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.renameLogicalId"></a>

```typescript
public renameLogicalId(oldId: string, newId: string): void
```

Rename a generated logical identities.

To modify the naming scheme strategy, extend the `Stack` class and
override the `allocateLogicalId` method.

###### `oldId`<sup>Required</sup> <a name="oldId" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.renameLogicalId.parameter.oldId"></a>

- *Type:* string

---

###### `newId`<sup>Required</sup> <a name="newId" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.renameLogicalId.parameter.newId"></a>

- *Type:* string

---

##### `reportMissingContextKey` <a name="reportMissingContextKey" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.reportMissingContextKey"></a>

```typescript
public reportMissingContextKey(report: MissingContext): void
```

Indicate that a context key was expected.

Contains instructions which will be emitted into the cloud assembly on how
the key should be supplied.

###### `report`<sup>Required</sup> <a name="report" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.reportMissingContextKey.parameter.report"></a>

- *Type:* aws-cdk-lib.cloud_assembly_schema.MissingContext

The set of parameters needed to obtain the context.

---

##### `resolve` <a name="resolve" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.resolve"></a>

```typescript
public resolve(obj: any): any
```

Resolve a tokenized value in the context of the current stack.

###### `obj`<sup>Required</sup> <a name="obj" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.resolve.parameter.obj"></a>

- *Type:* any

---

##### `splitArn` <a name="splitArn" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.splitArn"></a>

```typescript
public splitArn(arn: string, arnFormat: ArnFormat): ArnComponents
```

Splits the provided ARN into its components.

Works both if 'arn' is a string like 'arn:aws:s3:::bucket',
and a Token representing a dynamic CloudFormation expression
(in which case the returned components will also be dynamic CloudFormation expressions,
encoded as Tokens).

###### `arn`<sup>Required</sup> <a name="arn" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.splitArn.parameter.arn"></a>

- *Type:* string

the ARN to split into its components.

---

###### `arnFormat`<sup>Required</sup> <a name="arnFormat" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.splitArn.parameter.arnFormat"></a>

- *Type:* aws-cdk-lib.ArnFormat

the expected format of 'arn' - depends on what format the service 'arn' represents uses.

---

##### `toJsonString` <a name="toJsonString" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.toJsonString"></a>

```typescript
public toJsonString(obj: any, space?: number): string
```

Convert an object, potentially containing tokens, to a JSON string.

###### `obj`<sup>Required</sup> <a name="obj" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.toJsonString.parameter.obj"></a>

- *Type:* any

---

###### `space`<sup>Optional</sup> <a name="space" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.toJsonString.parameter.space"></a>

- *Type:* number

---

##### `toYamlString` <a name="toYamlString" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.toYamlString"></a>

```typescript
public toYamlString(obj: any): string
```

Convert an object, potentially containing tokens, to a YAML string.

###### `obj`<sup>Required</sup> <a name="obj" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.toYamlString.parameter.obj"></a>

- *Type:* any

---

#### Static Functions <a name="Static Functions" id="Static Functions"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.isConstruct">isConstruct</a></code> | Checks if `x` is a construct. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.isStack">isStack</a></code> | Return whether the given object is a Stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.of">of</a></code> | Looks up the first stack scope in which `construct` is defined. |

---

##### `isConstruct` <a name="isConstruct" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.isConstruct"></a>

```typescript
import { EC2InstanceRunningScheduleStack } from 'ec2-instance-running-scheduler'

EC2InstanceRunningScheduleStack.isConstruct(x: any)
```

Checks if `x` is a construct.

Use this method instead of `instanceof` to properly detect `Construct`
instances, even when the construct library is symlinked.

Explanation: in JavaScript, multiple copies of the `constructs` library on
disk are seen as independent, completely different libraries. As a
consequence, the class `Construct` in each copy of the `constructs` library
is seen as a different class, and an instance of one class will not test as
`instanceof` the other class. `npm install` will not create installations
like this, but users may manually symlink construct libraries together or
use a monorepo tool: in those cases, multiple copies of the `constructs`
library can be accidentally installed, and `instanceof` will behave
unpredictably. It is safest to avoid using `instanceof`, and using
this type-testing method instead.

###### `x`<sup>Required</sup> <a name="x" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.isConstruct.parameter.x"></a>

- *Type:* any

Any object.

---

##### `isStack` <a name="isStack" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.isStack"></a>

```typescript
import { EC2InstanceRunningScheduleStack } from 'ec2-instance-running-scheduler'

EC2InstanceRunningScheduleStack.isStack(x: any)
```

Return whether the given object is a Stack.

We do attribute detection since we can't reliably use 'instanceof'.

###### `x`<sup>Required</sup> <a name="x" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.isStack.parameter.x"></a>

- *Type:* any

---

##### `of` <a name="of" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.of"></a>

```typescript
import { EC2InstanceRunningScheduleStack } from 'ec2-instance-running-scheduler'

EC2InstanceRunningScheduleStack.of(construct: IConstruct)
```

Looks up the first stack scope in which `construct` is defined.

Fails if there is no stack up the tree.

###### `construct`<sup>Required</sup> <a name="construct" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.of.parameter.construct"></a>

- *Type:* constructs.IConstruct

The construct to start the search from.

---

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.node">node</a></code> | <code>constructs.Node</code> | The tree node. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.account">account</a></code> | <code>string</code> | The AWS account into which this stack will be deployed. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.artifactId">artifactId</a></code> | <code>string</code> | The ID of the cloud assembly artifact for this stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.availabilityZones">availabilityZones</a></code> | <code>string[]</code> | Returns the list of AZs that are available in the AWS environment (account/region) associated with this stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.bundlingRequired">bundlingRequired</a></code> | <code>boolean</code> | Indicates whether the stack requires bundling or not. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.dependencies">dependencies</a></code> | <code>aws-cdk-lib.Stack[]</code> | Return the stacks this stack depends on. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.environment">environment</a></code> | <code>string</code> | The environment coordinates in which this stack is deployed. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.nested">nested</a></code> | <code>boolean</code> | Indicates if this is a nested stack, in which case `parentStack` will include a reference to it's parent. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.notificationArns">notificationArns</a></code> | <code>string[]</code> | Returns the list of notification Amazon Resource Names (ARNs) for the current stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.partition">partition</a></code> | <code>string</code> | The partition in which this stack is defined. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.region">region</a></code> | <code>string</code> | The AWS region into which this stack will be deployed (e.g. `us-west-2`). |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.stackId">stackId</a></code> | <code>string</code> | The ID of the stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.stackName">stackName</a></code> | <code>string</code> | The concrete CloudFormation physical stack name. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.synthesizer">synthesizer</a></code> | <code>aws-cdk-lib.IStackSynthesizer</code> | Synthesis method for this stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.tags">tags</a></code> | <code>aws-cdk-lib.TagManager</code> | Tags to be applied to the stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.templateFile">templateFile</a></code> | <code>string</code> | The name of the CloudFormation template file emitted to the output directory during synthesis. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.templateOptions">templateOptions</a></code> | <code>aws-cdk-lib.ITemplateOptions</code> | Options for CloudFormation template (like version, transform, description). |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.urlSuffix">urlSuffix</a></code> | <code>string</code> | The Amazon domain suffix for the region in which this stack is defined. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.nestedStackParent">nestedStackParent</a></code> | <code>aws-cdk-lib.Stack</code> | If this is a nested stack, returns it's parent stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.nestedStackResource">nestedStackResource</a></code> | <code>aws-cdk-lib.CfnResource</code> | If this is a nested stack, this represents its `AWS::CloudFormation::Stack` resource. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.terminationProtection">terminationProtection</a></code> | <code>boolean</code> | Whether termination protection is enabled for this stack. |

---

##### `node`<sup>Required</sup> <a name="node" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.node"></a>

```typescript
public readonly node: Node;
```

- *Type:* constructs.Node

The tree node.

---

##### `account`<sup>Required</sup> <a name="account" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.account"></a>

```typescript
public readonly account: string;
```

- *Type:* string

The AWS account into which this stack will be deployed.

This value is resolved according to the following rules:

1. The value provided to `env.account` when the stack is defined. This can
   either be a concrete account (e.g. `585695031111`) or the
   `Aws.ACCOUNT_ID` token.
3. `Aws.ACCOUNT_ID`, which represents the CloudFormation intrinsic reference
   `{ "Ref": "AWS::AccountId" }` encoded as a string token.

Preferably, you should use the return value as an opaque string and not
attempt to parse it to implement your logic. If you do, you must first
check that it is a concrete value an not an unresolved token. If this
value is an unresolved token (`Token.isUnresolved(stack.account)` returns
`true`), this implies that the user wishes that this stack will synthesize
into an **account-agnostic template**. In this case, your code should either
fail (throw an error, emit a synth error using `Annotations.of(construct).addError()`) or
implement some other account-agnostic behavior.

---

##### `artifactId`<sup>Required</sup> <a name="artifactId" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.artifactId"></a>

```typescript
public readonly artifactId: string;
```

- *Type:* string

The ID of the cloud assembly artifact for this stack.

---

##### `availabilityZones`<sup>Required</sup> <a name="availabilityZones" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.availabilityZones"></a>

```typescript
public readonly availabilityZones: string[];
```

- *Type:* string[]

Returns the list of AZs that are available in the AWS environment (account/region) associated with this stack.

If the stack is environment-agnostic (either account and/or region are
tokens), this property will return an array with 2 tokens that will resolve
at deploy-time to the first two availability zones returned from CloudFormation's
`Fn::GetAZs` intrinsic function.

If they are not available in the context, returns a set of dummy values and
reports them as missing, and let the CLI resolve them by calling EC2
`DescribeAvailabilityZones` on the target environment.

To specify a different strategy for selecting availability zones override this method.

---

##### `bundlingRequired`<sup>Required</sup> <a name="bundlingRequired" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.bundlingRequired"></a>

```typescript
public readonly bundlingRequired: boolean;
```

- *Type:* boolean

Indicates whether the stack requires bundling or not.

---

##### `dependencies`<sup>Required</sup> <a name="dependencies" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.dependencies"></a>

```typescript
public readonly dependencies: Stack[];
```

- *Type:* aws-cdk-lib.Stack[]

Return the stacks this stack depends on.

---

##### `environment`<sup>Required</sup> <a name="environment" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.environment"></a>

```typescript
public readonly environment: string;
```

- *Type:* string

The environment coordinates in which this stack is deployed.

In the form
`aws://account/region`. Use `stack.account` and `stack.region` to obtain
the specific values, no need to parse.

You can use this value to determine if two stacks are targeting the same
environment.

If either `stack.account` or `stack.region` are not concrete values (e.g.
`Aws.ACCOUNT_ID` or `Aws.REGION`) the special strings `unknown-account` and/or
`unknown-region` will be used respectively to indicate this stack is
region/account-agnostic.

---

##### `nested`<sup>Required</sup> <a name="nested" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.nested"></a>

```typescript
public readonly nested: boolean;
```

- *Type:* boolean

Indicates if this is a nested stack, in which case `parentStack` will include a reference to it's parent.

---

##### `notificationArns`<sup>Required</sup> <a name="notificationArns" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.notificationArns"></a>

```typescript
public readonly notificationArns: string[];
```

- *Type:* string[]

Returns the list of notification Amazon Resource Names (ARNs) for the current stack.

---

##### `partition`<sup>Required</sup> <a name="partition" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.partition"></a>

```typescript
public readonly partition: string;
```

- *Type:* string

The partition in which this stack is defined.

---

##### `region`<sup>Required</sup> <a name="region" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.region"></a>

```typescript
public readonly region: string;
```

- *Type:* string

The AWS region into which this stack will be deployed (e.g. `us-west-2`).

This value is resolved according to the following rules:

1. The value provided to `env.region` when the stack is defined. This can
   either be a concrete region (e.g. `us-west-2`) or the `Aws.REGION`
   token.
3. `Aws.REGION`, which is represents the CloudFormation intrinsic reference
   `{ "Ref": "AWS::Region" }` encoded as a string token.

Preferably, you should use the return value as an opaque string and not
attempt to parse it to implement your logic. If you do, you must first
check that it is a concrete value an not an unresolved token. If this
value is an unresolved token (`Token.isUnresolved(stack.region)` returns
`true`), this implies that the user wishes that this stack will synthesize
into a **region-agnostic template**. In this case, your code should either
fail (throw an error, emit a synth error using `Annotations.of(construct).addError()`) or
implement some other region-agnostic behavior.

---

##### `stackId`<sup>Required</sup> <a name="stackId" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.stackId"></a>

```typescript
public readonly stackId: string;
```

- *Type:* string

The ID of the stack.

---

*Example*

```typescript
// After resolving, looks like
'arn:aws:cloudformation:us-west-2:123456789012:stack/teststack/51af3dc0-da77-11e4-872e-1234567db123'
```


##### `stackName`<sup>Required</sup> <a name="stackName" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.stackName"></a>

```typescript
public readonly stackName: string;
```

- *Type:* string

The concrete CloudFormation physical stack name.

This is either the name defined explicitly in the `stackName` prop or
allocated based on the stack's location in the construct tree. Stacks that
are directly defined under the app use their construct `id` as their stack
name. Stacks that are defined deeper within the tree will use a hashed naming
scheme based on the construct path to ensure uniqueness.

If you wish to obtain the deploy-time AWS::StackName intrinsic,
you can use `Aws.STACK_NAME` directly.

---

##### `synthesizer`<sup>Required</sup> <a name="synthesizer" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.synthesizer"></a>

```typescript
public readonly synthesizer: IStackSynthesizer;
```

- *Type:* aws-cdk-lib.IStackSynthesizer

Synthesis method for this stack.

---

##### `tags`<sup>Required</sup> <a name="tags" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.tags"></a>

```typescript
public readonly tags: TagManager;
```

- *Type:* aws-cdk-lib.TagManager

Tags to be applied to the stack.

---

##### `templateFile`<sup>Required</sup> <a name="templateFile" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.templateFile"></a>

```typescript
public readonly templateFile: string;
```

- *Type:* string

The name of the CloudFormation template file emitted to the output directory during synthesis.

Example value: `MyStack.template.json`

---

##### `templateOptions`<sup>Required</sup> <a name="templateOptions" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.templateOptions"></a>

```typescript
public readonly templateOptions: ITemplateOptions;
```

- *Type:* aws-cdk-lib.ITemplateOptions

Options for CloudFormation template (like version, transform, description).

---

##### `urlSuffix`<sup>Required</sup> <a name="urlSuffix" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.urlSuffix"></a>

```typescript
public readonly urlSuffix: string;
```

- *Type:* string

The Amazon domain suffix for the region in which this stack is defined.

---

##### `nestedStackParent`<sup>Optional</sup> <a name="nestedStackParent" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.nestedStackParent"></a>

```typescript
public readonly nestedStackParent: Stack;
```

- *Type:* aws-cdk-lib.Stack

If this is a nested stack, returns it's parent stack.

---

##### `nestedStackResource`<sup>Optional</sup> <a name="nestedStackResource" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.nestedStackResource"></a>

```typescript
public readonly nestedStackResource: CfnResource;
```

- *Type:* aws-cdk-lib.CfnResource

If this is a nested stack, this represents its `AWS::CloudFormation::Stack` resource.

`undefined` for top-level (non-nested) stacks.

---

##### `terminationProtection`<sup>Required</sup> <a name="terminationProtection" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStack.property.terminationProtection"></a>

```typescript
public readonly terminationProtection: boolean;
```

- *Type:* boolean

Whether termination protection is enabled for this stack.

---


### RunningSchedulerFailureDetection <a name="RunningSchedulerFailureDetection" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection"></a>

- *Implements:* constructs.IConstruct, constructs.IDependable

CloudWatch alarms and log-based metrics for the EC2 instance running scheduler.

Extends {@link LambdaFailureDetector} with scheduler-specific log filters.
Platform alarms from `lambda-failure-detector` include `Errors` and `Throttles`.
- `lambdaErrorsAlarm` – `AWS/Lambda` `Errors` metric.
- `lambdaThrottlesAlarm` – `AWS/Lambda` `Throttles` metric.
- `instanceStatusFailureAlarm` – log filter for `ResourceWaitFailed` or `InstanceActionFailed`.
- `notificationPostFailureAlarm` – log filter for `running-scheduler: notification post failed`.
- `durableExecutionFailureAlarm` – log filter for {@link RUNNING_SCHEDULER_EXECUTION_FAILED_LOG}.

Custom metrics are published under the `EC2InstanceRunningScheduler` namespace.

#### Initializers <a name="Initializers" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.Initializer"></a>

```typescript
import { RunningSchedulerFailureDetection } from 'ec2-instance-running-scheduler'

new RunningSchedulerFailureDetection(scope: Construct, id: string, props: RunningSchedulerFailureDetectionResourcesProps)
```

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.Initializer.parameter.scope">scope</a></code> | <code>constructs.Construct</code> | - Parent construct. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.Initializer.parameter.id">id</a></code> | <code>string</code> | - Construct id. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.Initializer.parameter.props">props</a></code> | <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetectionResourcesProps">RunningSchedulerFailureDetectionResourcesProps</a></code> | - Lambda, log group, and optional alarm notification topic. |

---

##### `scope`<sup>Required</sup> <a name="scope" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.Initializer.parameter.scope"></a>

- *Type:* constructs.Construct

Parent construct.

---

##### `id`<sup>Required</sup> <a name="id" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.Initializer.parameter.id"></a>

- *Type:* string

Construct id.

---

##### `props`<sup>Required</sup> <a name="props" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.Initializer.parameter.props"></a>

- *Type:* <a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetectionResourcesProps">RunningSchedulerFailureDetectionResourcesProps</a>

Lambda, log group, and optional alarm notification topic.

---

#### Methods <a name="Methods" id="Methods"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.toString">toString</a></code> | Returns a string representation of this construct. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.with">with</a></code> | Applies one or more mixins to this construct. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.findLogFilterAlarm">findLogFilterAlarm</a></code> | Returns the log-filter alarm for the given filter id, or undefined when missing. |

---

##### `toString` <a name="toString" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.toString"></a>

```typescript
public toString(): string
```

Returns a string representation of this construct.

##### `with` <a name="with" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.with"></a>

```typescript
public with(mixins: ...IMixin[]): IConstruct
```

Applies one or more mixins to this construct.

Mixins are applied in order. The list of constructs is captured at the
start of the call, so constructs added by a mixin will not be visited.
Use multiple `with()` calls if subsequent mixins should apply to added
constructs.

###### `mixins`<sup>Required</sup> <a name="mixins" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.with.parameter.mixins"></a>

- *Type:* ...constructs.IMixin[]

The mixins to apply.

---

##### `findLogFilterAlarm` <a name="findLogFilterAlarm" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.findLogFilterAlarm"></a>

```typescript
public findLogFilterAlarm(id: string): Alarm
```

Returns the log-filter alarm for the given filter id, or undefined when missing.

###### `id`<sup>Required</sup> <a name="id" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.findLogFilterAlarm.parameter.id"></a>

- *Type:* string

Same as {@link LogFailureFilter.id}.

---

#### Static Functions <a name="Static Functions" id="Static Functions"></a>

| **Name** | **Description** |
| --- | --- |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.isConstruct">isConstruct</a></code> | Checks if `x` is a construct. |

---

##### `isConstruct` <a name="isConstruct" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.isConstruct"></a>

```typescript
import { RunningSchedulerFailureDetection } from 'ec2-instance-running-scheduler'

RunningSchedulerFailureDetection.isConstruct(x: any)
```

Checks if `x` is a construct.

Use this method instead of `instanceof` to properly detect `Construct`
instances, even when the construct library is symlinked.

Explanation: in JavaScript, multiple copies of the `constructs` library on
disk are seen as independent, completely different libraries. As a
consequence, the class `Construct` in each copy of the `constructs` library
is seen as a different class, and an instance of one class will not test as
`instanceof` the other class. `npm install` will not create installations
like this, but users may manually symlink construct libraries together or
use a monorepo tool: in those cases, multiple copies of the `constructs`
library can be accidentally installed, and `instanceof` will behave
unpredictably. It is safest to avoid using `instanceof`, and using
this type-testing method instead.

###### `x`<sup>Required</sup> <a name="x" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.isConstruct.parameter.x"></a>

- *Type:* any

Any object.

---

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.node">node</a></code> | <code>constructs.Node</code> | The tree node. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.lambdaErrorsAlarm">lambdaErrorsAlarm</a></code> | <code>aws-cdk-lib.aws_cloudwatch.Alarm</code> | Fires when the Lambda `Errors` metric is non-zero. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.lambdaThrottlesAlarm">lambdaThrottlesAlarm</a></code> | <code>aws-cdk-lib.aws_cloudwatch.Alarm</code> | Fires when the Lambda `Throttles` metric is non-zero. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.logFilterAlarms">logFilterAlarms</a></code> | <code>lambda-failure-detector.LogFailureAlarm[]</code> | Alarms for each log filter, in the same order as {@link LambdaFailureDetectorProps.logFailureFilters}. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.alarmTopic">alarmTopic</a></code> | <code>aws-cdk-lib.aws_sns.ITopic</code> | SNS topic used for alarm actions, when configured. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.compositeFailureAlarm">compositeFailureAlarm</a></code> | <code>aws-cdk-lib.aws_cloudwatch.CompositeAlarm</code> | Composite alarm that fires when any child failure alarm is in ALARM, when opted in. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.deadLetterErrorsAlarm">deadLetterErrorsAlarm</a></code> | <code>aws-cdk-lib.aws_cloudwatch.Alarm</code> | Fires when `DeadLetterErrors` is non-zero, when opted in. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.destinationDeliveryFailuresAlarm">destinationDeliveryFailuresAlarm</a></code> | <code>aws-cdk-lib.aws_cloudwatch.Alarm</code> | Fires when `DestinationDeliveryFailures` is non-zero, when opted in. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.iteratorAgeAlarm">iteratorAgeAlarm</a></code> | <code>aws-cdk-lib.aws_cloudwatch.Alarm</code> | Fires when stream `IteratorAge` reaches the configured threshold, when opted in. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.logGroup">logGroup</a></code> | <code>aws-cdk-lib.aws_logs.ILogGroup</code> | Log group used for log metric filters, when log filters are configured. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.durableExecutionFailureAlarm">durableExecutionFailureAlarm</a></code> | <code>aws-cdk-lib.aws_cloudwatch.Alarm</code> | Fires when the handler logs {@link RUNNING_SCHEDULER_EXECUTION_FAILED_LOG}. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.instanceStatusFailureAlarm">instanceStatusFailureAlarm</a></code> | <code>aws-cdk-lib.aws_cloudwatch.Alarm</code> | Fires when instance waiting fails (`ResourceWaitFailed`) or a Describe/Start/Stop call fails (`InstanceActionFailed`). |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.notificationPostFailureAlarm">notificationPostFailureAlarm</a></code> | <code>aws-cdk-lib.aws_cloudwatch.Alarm</code> | Fires when a configured Slack, SNS, or EventBridge notification send fails. |

---

##### `node`<sup>Required</sup> <a name="node" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.node"></a>

```typescript
public readonly node: Node;
```

- *Type:* constructs.Node

The tree node.

---

##### `lambdaErrorsAlarm`<sup>Required</sup> <a name="lambdaErrorsAlarm" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.lambdaErrorsAlarm"></a>

```typescript
public readonly lambdaErrorsAlarm: Alarm;
```

- *Type:* aws-cdk-lib.aws_cloudwatch.Alarm

Fires when the Lambda `Errors` metric is non-zero.

---

##### `lambdaThrottlesAlarm`<sup>Required</sup> <a name="lambdaThrottlesAlarm" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.lambdaThrottlesAlarm"></a>

```typescript
public readonly lambdaThrottlesAlarm: Alarm;
```

- *Type:* aws-cdk-lib.aws_cloudwatch.Alarm

Fires when the Lambda `Throttles` metric is non-zero.

---

##### `logFilterAlarms`<sup>Required</sup> <a name="logFilterAlarms" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.logFilterAlarms"></a>

```typescript
public readonly logFilterAlarms: LogFailureAlarm[];
```

- *Type:* lambda-failure-detector.LogFailureAlarm[]

Alarms for each log filter, in the same order as {@link LambdaFailureDetectorProps.logFailureFilters}.

---

##### `alarmTopic`<sup>Optional</sup> <a name="alarmTopic" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.alarmTopic"></a>

```typescript
public readonly alarmTopic: ITopic;
```

- *Type:* aws-cdk-lib.aws_sns.ITopic

SNS topic used for alarm actions, when configured.

---

##### `compositeFailureAlarm`<sup>Optional</sup> <a name="compositeFailureAlarm" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.compositeFailureAlarm"></a>

```typescript
public readonly compositeFailureAlarm: CompositeAlarm;
```

- *Type:* aws-cdk-lib.aws_cloudwatch.CompositeAlarm

Composite alarm that fires when any child failure alarm is in ALARM, when opted in.

---

##### `deadLetterErrorsAlarm`<sup>Optional</sup> <a name="deadLetterErrorsAlarm" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.deadLetterErrorsAlarm"></a>

```typescript
public readonly deadLetterErrorsAlarm: Alarm;
```

- *Type:* aws-cdk-lib.aws_cloudwatch.Alarm

Fires when `DeadLetterErrors` is non-zero, when opted in.

---

##### `destinationDeliveryFailuresAlarm`<sup>Optional</sup> <a name="destinationDeliveryFailuresAlarm" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.destinationDeliveryFailuresAlarm"></a>

```typescript
public readonly destinationDeliveryFailuresAlarm: Alarm;
```

- *Type:* aws-cdk-lib.aws_cloudwatch.Alarm

Fires when `DestinationDeliveryFailures` is non-zero, when opted in.

---

##### `iteratorAgeAlarm`<sup>Optional</sup> <a name="iteratorAgeAlarm" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.iteratorAgeAlarm"></a>

```typescript
public readonly iteratorAgeAlarm: Alarm;
```

- *Type:* aws-cdk-lib.aws_cloudwatch.Alarm

Fires when stream `IteratorAge` reaches the configured threshold, when opted in.

---

##### `logGroup`<sup>Optional</sup> <a name="logGroup" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.logGroup"></a>

```typescript
public readonly logGroup: ILogGroup;
```

- *Type:* aws-cdk-lib.aws_logs.ILogGroup

Log group used for log metric filters, when log filters are configured.

Undefined when there are no log filters.

---

##### `durableExecutionFailureAlarm`<sup>Required</sup> <a name="durableExecutionFailureAlarm" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.durableExecutionFailureAlarm"></a>

```typescript
public readonly durableExecutionFailureAlarm: Alarm;
```

- *Type:* aws-cdk-lib.aws_cloudwatch.Alarm

Fires when the handler logs {@link RUNNING_SCHEDULER_EXECUTION_FAILED_LOG}.

---

##### `instanceStatusFailureAlarm`<sup>Required</sup> <a name="instanceStatusFailureAlarm" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.instanceStatusFailureAlarm"></a>

```typescript
public readonly instanceStatusFailureAlarm: Alarm;
```

- *Type:* aws-cdk-lib.aws_cloudwatch.Alarm

Fires when instance waiting fails (`ResourceWaitFailed`) or a Describe/Start/Stop call fails (`InstanceActionFailed`).

---

##### `notificationPostFailureAlarm`<sup>Required</sup> <a name="notificationPostFailureAlarm" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetection.property.notificationPostFailureAlarm"></a>

```typescript
public readonly notificationPostFailureAlarm: Alarm;
```

- *Type:* aws-cdk-lib.aws_cloudwatch.Alarm

Fires when a configured Slack, SNS, or EventBridge notification send fails.

---


## Structs <a name="Structs" id="Structs"></a>

### EC2InstanceRunningSchedulerProps <a name="EC2InstanceRunningSchedulerProps" id="ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps"></a>

Properties for creating an EC2 instance running scheduler.

#### Initializer <a name="Initializer" id="ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.Initializer"></a>

```typescript
import { EC2InstanceRunningSchedulerProps } from 'ec2-instance-running-scheduler'

const eC2InstanceRunningSchedulerProps: EC2InstanceRunningSchedulerProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.targetResource">targetResource</a></code> | <code>resource-criteria-validator.ConstructResourceTagCriteria</code> | Tag-based targeting for EC2 instances to start/stop. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.durable">durable</a></code> | <code><a href="#ec2-instance-running-scheduler.RunningSchedulerDurableProps">RunningSchedulerDurableProps</a></code> | Durable Execution timeout and history retention. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.enableScheduling">enableScheduling</a></code> | <code>boolean</code> | Whether EventBridge Scheduler rules are enabled. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.failureDetection">failureDetection</a></code> | <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetectionProps">RunningSchedulerFailureDetectionProps</a></code> | Optional CloudWatch alarms and log-based metrics for failure detection. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.logGroup">logGroup</a></code> | <code><a href="#ec2-instance-running-scheduler.RunningSchedulerLogGroupProps">RunningSchedulerLogGroupProps</a></code> | CloudWatch Logs retention and removal policy for the function log group. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.notification">notification</a></code> | <code><a href="#ec2-instance-running-scheduler.EventBridgeNotification">EventBridgeNotification</a> \| <a href="#ec2-instance-running-scheduler.SlackNotification">SlackNotification</a> \| <a href="#ec2-instance-running-scheduler.SnsNotification">SnsNotification</a></code> | Where to report a completed run. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.resourceWait">resourceWait</a></code> | <code><a href="#ec2-instance-running-scheduler.ResourceWaitLimits">ResourceWaitLimits</a></code> | Per-instance wait limits for the running scheduler Lambda. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.runtime">runtime</a></code> | <code><a href="#ec2-instance-running-scheduler.RunningSchedulerRuntimeProps">RunningSchedulerRuntimeProps</a></code> | Lambda memory, invoke timeout, and per-invocation instance concurrency. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.saturationDetection">saturationDetection</a></code> | <code><a href="#ec2-instance-running-scheduler.RunningSchedulerSaturationDetectionProps">RunningSchedulerSaturationDetectionProps</a></code> | Optional CloudWatch alarms for Lambda Duration saturation. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.startSchedule">startSchedule</a></code> | <code><a href="#ec2-instance-running-scheduler.Schedule">Schedule</a></code> | Cron schedule for starting instances. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.stopSchedule">stopSchedule</a></code> | <code><a href="#ec2-instance-running-scheduler.Schedule">Schedule</a></code> | Cron schedule for stopping instances. |

---

##### `targetResource`<sup>Required</sup> <a name="targetResource" id="ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.targetResource"></a>

```typescript
public readonly targetResource: ConstructResourceTagCriteria;
```

- *Type:* resource-criteria-validator.ConstructResourceTagCriteria

Tag-based targeting for EC2 instances to start/stop.

---

##### `durable`<sup>Optional</sup> <a name="durable" id="ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.durable"></a>

```typescript
public readonly durable: RunningSchedulerDurableProps;
```

- *Type:* <a href="#ec2-instance-running-scheduler.RunningSchedulerDurableProps">RunningSchedulerDurableProps</a>
- *Default:* executionTimeout 2 hours, retentionPeriod 1 day

Durable Execution timeout and history retention.

---

##### `enableScheduling`<sup>Optional</sup> <a name="enableScheduling" id="ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.enableScheduling"></a>

```typescript
public readonly enableScheduling: boolean;
```

- *Type:* boolean

Whether EventBridge Scheduler rules are enabled.

Defaults to true if omitted.

---

##### `failureDetection`<sup>Optional</sup> <a name="failureDetection" id="ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.failureDetection"></a>

```typescript
public readonly failureDetection: RunningSchedulerFailureDetectionProps;
```

- *Type:* <a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetectionProps">RunningSchedulerFailureDetectionProps</a>
- *Default:* disabled when omitted

Optional CloudWatch alarms and log-based metrics for failure detection.

Set `enabled: true` to create alarms; optionally pass `alarmTopic` for SNS notifications.

---

##### `logGroup`<sup>Optional</sup> <a name="logGroup" id="ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.logGroup"></a>

```typescript
public readonly logGroup: RunningSchedulerLogGroupProps;
```

- *Type:* <a href="#ec2-instance-running-scheduler.RunningSchedulerLogGroupProps">RunningSchedulerLogGroupProps</a>
- *Default:* RetentionDays.THREE_MONTHS, RemovalPolicy.RETAIN_ON_UPDATE_OR_DELETE

CloudWatch Logs retention and removal policy for the function log group.

---

##### `notification`<sup>Optional</sup> <a name="notification" id="ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.notification"></a>

```typescript
public readonly notification: EventBridgeNotification | SlackNotification | SnsNotification;
```

- *Type:* <a href="#ec2-instance-running-scheduler.EventBridgeNotification">EventBridgeNotification</a> | <a href="#ec2-instance-running-scheduler.SlackNotification">SlackNotification</a> | <a href="#ec2-instance-running-scheduler.SnsNotification">SnsNotification</a>
- *Default:* logs only (no Slack, SNS, or EventBridge permissions)

Where to report a completed run.

---

##### `resourceWait`<sup>Optional</sup> <a name="resourceWait" id="ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.resourceWait"></a>

```typescript
public readonly resourceWait: ResourceWaitLimits;
```

- *Type:* <a href="#ec2-instance-running-scheduler.ResourceWaitLimits">ResourceWaitLimits</a>
- *Default:* {@link DEFAULT_MAX_LOOP_COUNT }, {@link DEFAULT_MAX_ELAPSED_SECONDS }, {@link DEFAULT_STATUS_CHANGE_WAIT_SECONDS }

Per-instance wait limits for the running scheduler Lambda.

---

##### `runtime`<sup>Optional</sup> <a name="runtime" id="ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.runtime"></a>

```typescript
public readonly runtime: RunningSchedulerRuntimeProps;
```

- *Type:* <a href="#ec2-instance-running-scheduler.RunningSchedulerRuntimeProps">RunningSchedulerRuntimeProps</a>
- *Default:* 512 MB, 15 minutes, {@link DEFAULT_MAX_CONCURRENCY } (10)

Lambda memory, invoke timeout, and per-invocation instance concurrency.

---

##### `saturationDetection`<sup>Optional</sup> <a name="saturationDetection" id="ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.saturationDetection"></a>

```typescript
public readonly saturationDetection: RunningSchedulerSaturationDetectionProps;
```

- *Type:* <a href="#ec2-instance-running-scheduler.RunningSchedulerSaturationDetectionProps">RunningSchedulerSaturationDetectionProps</a>
- *Default:* disabled when omitted

Optional CloudWatch alarms for Lambda Duration saturation.

Set `enabled: true` to create alarms; optionally pass `alarmTopic` for SNS notifications.

---

##### `startSchedule`<sup>Optional</sup> <a name="startSchedule" id="ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.startSchedule"></a>

```typescript
public readonly startSchedule: Schedule;
```

- *Type:* <a href="#ec2-instance-running-scheduler.Schedule">Schedule</a>

Cron schedule for starting instances.

---

##### `stopSchedule`<sup>Optional</sup> <a name="stopSchedule" id="ec2-instance-running-scheduler.EC2InstanceRunningSchedulerProps.property.stopSchedule"></a>

```typescript
public readonly stopSchedule: Schedule;
```

- *Type:* <a href="#ec2-instance-running-scheduler.Schedule">Schedule</a>

Cron schedule for stopping instances.

---

### EC2InstanceRunningScheduleStackProps <a name="EC2InstanceRunningScheduleStackProps" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps"></a>

Props for the EC2 instance running schedule CDK stack.

Scheduler fields match {@link EC2InstanceRunningSchedulerProps}. Stack settings such as `env` stay on the stack.

#### Initializer <a name="Initializer" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.Initializer"></a>

```typescript
import { EC2InstanceRunningScheduleStackProps } from 'ec2-instance-running-scheduler'

const eC2InstanceRunningScheduleStackProps: EC2InstanceRunningScheduleStackProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.targetResource">targetResource</a></code> | <code>resource-criteria-validator.ConstructResourceTagCriteria</code> | Tag-based targeting for EC2 instances to start/stop. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.durable">durable</a></code> | <code><a href="#ec2-instance-running-scheduler.RunningSchedulerDurableProps">RunningSchedulerDurableProps</a></code> | Durable Execution timeout and history retention. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.enableScheduling">enableScheduling</a></code> | <code>boolean</code> | Whether EventBridge Scheduler rules are enabled. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.failureDetection">failureDetection</a></code> | <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetectionProps">RunningSchedulerFailureDetectionProps</a></code> | Optional CloudWatch alarms and log-based metrics for failure detection. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.logGroup">logGroup</a></code> | <code><a href="#ec2-instance-running-scheduler.RunningSchedulerLogGroupProps">RunningSchedulerLogGroupProps</a></code> | CloudWatch Logs retention and removal policy for the function log group. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.notification">notification</a></code> | <code><a href="#ec2-instance-running-scheduler.EventBridgeNotification">EventBridgeNotification</a> \| <a href="#ec2-instance-running-scheduler.SlackNotification">SlackNotification</a> \| <a href="#ec2-instance-running-scheduler.SnsNotification">SnsNotification</a></code> | Where to report a completed run. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.resourceWait">resourceWait</a></code> | <code><a href="#ec2-instance-running-scheduler.ResourceWaitLimits">ResourceWaitLimits</a></code> | Per-instance wait limits for the running scheduler Lambda. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.runtime">runtime</a></code> | <code><a href="#ec2-instance-running-scheduler.RunningSchedulerRuntimeProps">RunningSchedulerRuntimeProps</a></code> | Lambda memory, invoke timeout, and per-invocation instance concurrency. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.saturationDetection">saturationDetection</a></code> | <code><a href="#ec2-instance-running-scheduler.RunningSchedulerSaturationDetectionProps">RunningSchedulerSaturationDetectionProps</a></code> | Optional CloudWatch alarms for Lambda Duration saturation. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.startSchedule">startSchedule</a></code> | <code><a href="#ec2-instance-running-scheduler.Schedule">Schedule</a></code> | Cron schedule for starting instances. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.stopSchedule">stopSchedule</a></code> | <code><a href="#ec2-instance-running-scheduler.Schedule">Schedule</a></code> | Cron schedule for stopping instances. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.analyticsReporting">analyticsReporting</a></code> | <code>boolean</code> | Include runtime versioning information in this Stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.crossRegionReferences">crossRegionReferences</a></code> | <code>boolean</code> | Enable this flag to allow native cross region stack references. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.description">description</a></code> | <code>string</code> | A description of the stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.env">env</a></code> | <code>aws-cdk-lib.Environment</code> | The AWS environment (account/region) where this stack will be deployed. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.notificationArns">notificationArns</a></code> | <code>string[]</code> | SNS Topic ARNs that will receive stack events. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.permissionsBoundary">permissionsBoundary</a></code> | <code>aws-cdk-lib.PermissionsBoundary</code> | Options for applying a permissions boundary to all IAM Roles and Users created within this Stage. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.propertyInjectors">propertyInjectors</a></code> | <code>aws-cdk-lib.IPropertyInjector[]</code> | A list of IPropertyInjector attached to this Stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.stackName">stackName</a></code> | <code>string</code> | Name to deploy the stack with. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.suppressTemplateIndentation">suppressTemplateIndentation</a></code> | <code>boolean</code> | Enable this flag to suppress indentation in generated CloudFormation templates. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.synthesizer">synthesizer</a></code> | <code>aws-cdk-lib.IStackSynthesizer</code> | Synthesis method to use while deploying this stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.tags">tags</a></code> | <code>{[ key: string ]: string}</code> | Tags that will be applied to the Stack. |
| <code><a href="#ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.terminationProtection">terminationProtection</a></code> | <code>boolean</code> | Whether to enable termination protection for this stack. |

---

##### `targetResource`<sup>Required</sup> <a name="targetResource" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.targetResource"></a>

```typescript
public readonly targetResource: ConstructResourceTagCriteria;
```

- *Type:* resource-criteria-validator.ConstructResourceTagCriteria

Tag-based targeting for EC2 instances to start/stop.

---

##### `durable`<sup>Optional</sup> <a name="durable" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.durable"></a>

```typescript
public readonly durable: RunningSchedulerDurableProps;
```

- *Type:* <a href="#ec2-instance-running-scheduler.RunningSchedulerDurableProps">RunningSchedulerDurableProps</a>
- *Default:* executionTimeout 2 hours, retentionPeriod 1 day

Durable Execution timeout and history retention.

---

##### `enableScheduling`<sup>Optional</sup> <a name="enableScheduling" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.enableScheduling"></a>

```typescript
public readonly enableScheduling: boolean;
```

- *Type:* boolean

Whether EventBridge Scheduler rules are enabled.

Defaults to true if omitted.

---

##### `failureDetection`<sup>Optional</sup> <a name="failureDetection" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.failureDetection"></a>

```typescript
public readonly failureDetection: RunningSchedulerFailureDetectionProps;
```

- *Type:* <a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetectionProps">RunningSchedulerFailureDetectionProps</a>
- *Default:* disabled when omitted

Optional CloudWatch alarms and log-based metrics for failure detection.

Set `enabled: true` to create alarms; optionally pass `alarmTopic` for SNS notifications.

---

##### `logGroup`<sup>Optional</sup> <a name="logGroup" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.logGroup"></a>

```typescript
public readonly logGroup: RunningSchedulerLogGroupProps;
```

- *Type:* <a href="#ec2-instance-running-scheduler.RunningSchedulerLogGroupProps">RunningSchedulerLogGroupProps</a>
- *Default:* RetentionDays.THREE_MONTHS, RemovalPolicy.RETAIN_ON_UPDATE_OR_DELETE

CloudWatch Logs retention and removal policy for the function log group.

---

##### `notification`<sup>Optional</sup> <a name="notification" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.notification"></a>

```typescript
public readonly notification: EventBridgeNotification | SlackNotification | SnsNotification;
```

- *Type:* <a href="#ec2-instance-running-scheduler.EventBridgeNotification">EventBridgeNotification</a> | <a href="#ec2-instance-running-scheduler.SlackNotification">SlackNotification</a> | <a href="#ec2-instance-running-scheduler.SnsNotification">SnsNotification</a>
- *Default:* logs only (no Slack, SNS, or EventBridge permissions)

Where to report a completed run.

---

##### `resourceWait`<sup>Optional</sup> <a name="resourceWait" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.resourceWait"></a>

```typescript
public readonly resourceWait: ResourceWaitLimits;
```

- *Type:* <a href="#ec2-instance-running-scheduler.ResourceWaitLimits">ResourceWaitLimits</a>
- *Default:* {@link DEFAULT_MAX_LOOP_COUNT }, {@link DEFAULT_MAX_ELAPSED_SECONDS }, {@link DEFAULT_STATUS_CHANGE_WAIT_SECONDS }

Per-instance wait limits for the running scheduler Lambda.

---

##### `runtime`<sup>Optional</sup> <a name="runtime" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.runtime"></a>

```typescript
public readonly runtime: RunningSchedulerRuntimeProps;
```

- *Type:* <a href="#ec2-instance-running-scheduler.RunningSchedulerRuntimeProps">RunningSchedulerRuntimeProps</a>
- *Default:* 512 MB, 15 minutes, {@link DEFAULT_MAX_CONCURRENCY } (10)

Lambda memory, invoke timeout, and per-invocation instance concurrency.

---

##### `saturationDetection`<sup>Optional</sup> <a name="saturationDetection" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.saturationDetection"></a>

```typescript
public readonly saturationDetection: RunningSchedulerSaturationDetectionProps;
```

- *Type:* <a href="#ec2-instance-running-scheduler.RunningSchedulerSaturationDetectionProps">RunningSchedulerSaturationDetectionProps</a>
- *Default:* disabled when omitted

Optional CloudWatch alarms for Lambda Duration saturation.

Set `enabled: true` to create alarms; optionally pass `alarmTopic` for SNS notifications.

---

##### `startSchedule`<sup>Optional</sup> <a name="startSchedule" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.startSchedule"></a>

```typescript
public readonly startSchedule: Schedule;
```

- *Type:* <a href="#ec2-instance-running-scheduler.Schedule">Schedule</a>

Cron schedule for starting instances.

---

##### `stopSchedule`<sup>Optional</sup> <a name="stopSchedule" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.stopSchedule"></a>

```typescript
public readonly stopSchedule: Schedule;
```

- *Type:* <a href="#ec2-instance-running-scheduler.Schedule">Schedule</a>

Cron schedule for stopping instances.

---

##### `analyticsReporting`<sup>Optional</sup> <a name="analyticsReporting" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.analyticsReporting"></a>

```typescript
public readonly analyticsReporting: boolean;
```

- *Type:* boolean
- *Default:* `analyticsReporting` setting of containing `App`, or value of 'aws:cdk:version-reporting' context key

Include runtime versioning information in this Stack.

---

##### `crossRegionReferences`<sup>Optional</sup> <a name="crossRegionReferences" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.crossRegionReferences"></a>

```typescript
public readonly crossRegionReferences: boolean;
```

- *Type:* boolean
- *Default:* false

Enable this flag to allow native cross region stack references.

Enabling this will create a CloudFormation custom resource
in both the producing stack and consuming stack in order to perform the export/import

This feature is currently experimental

---

##### `description`<sup>Optional</sup> <a name="description" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.description"></a>

```typescript
public readonly description: string;
```

- *Type:* string
- *Default:* No description.

A description of the stack.

---

##### `env`<sup>Optional</sup> <a name="env" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.env"></a>

```typescript
public readonly env: Environment;
```

- *Type:* aws-cdk-lib.Environment
- *Default:* The environment of the containing `Stage` if available, otherwise create the stack will be environment-agnostic.

The AWS environment (account/region) where this stack will be deployed.

Set the `region`/`account` fields of `env` to either a concrete value to
select the indicated environment (recommended for production stacks), or to
the values of environment variables
`CDK_DEFAULT_REGION`/`CDK_DEFAULT_ACCOUNT` to let the target environment
depend on the AWS credentials/configuration that the CDK CLI is executed
under (recommended for development stacks).

If the `Stack` is instantiated inside a `Stage`, any undefined
`region`/`account` fields from `env` will default to the same field on the
encompassing `Stage`, if configured there.

If either `region` or `account` are not set nor inherited from `Stage`, the
Stack will be considered "*environment-agnostic*"". Environment-agnostic
stacks can be deployed to any environment but may not be able to take
advantage of all features of the CDK. For example, they will not be able to
use environmental context lookups such as `ec2.Vpc.fromLookup` and will not
automatically translate Service Principals to the right format based on the
environment's AWS partition, and other such enhancements.

---

*Example*

```typescript
// Use a concrete account and region to deploy this stack to:
// `.account` and `.region` will simply return these values.
new Stack(app, 'Stack1', {
  env: {
    account: '123456789012',
    region: 'us-east-1'
  },
});

// Use the CLI's current credentials to determine the target environment:
// `.account` and `.region` will reflect the account+region the CLI
// is configured to use (based on the user CLI credentials)
new Stack(app, 'Stack2', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION
  },
});

// Define multiple stacks stage associated with an environment
const myStage = new Stage(app, 'MyStage', {
  env: {
    account: '123456789012',
    region: 'us-east-1'
  }
});

// both of these stacks will use the stage's account/region:
// `.account` and `.region` will resolve to the concrete values as above
new MyStack(myStage, 'Stack1');
new YourStack(myStage, 'Stack2');

// Define an environment-agnostic stack:
// `.account` and `.region` will resolve to `{ "Ref": "AWS::AccountId" }` and `{ "Ref": "AWS::Region" }` respectively.
// which will only resolve to actual values by CloudFormation during deployment.
new MyStack(app, 'Stack1');
```


##### `notificationArns`<sup>Optional</sup> <a name="notificationArns" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.notificationArns"></a>

```typescript
public readonly notificationArns: string[];
```

- *Type:* string[]
- *Default:* no notification arns.

SNS Topic ARNs that will receive stack events.

---

##### `permissionsBoundary`<sup>Optional</sup> <a name="permissionsBoundary" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.permissionsBoundary"></a>

```typescript
public readonly permissionsBoundary: PermissionsBoundary;
```

- *Type:* aws-cdk-lib.PermissionsBoundary
- *Default:* no permissions boundary is applied

Options for applying a permissions boundary to all IAM Roles and Users created within this Stage.

---

##### `propertyInjectors`<sup>Optional</sup> <a name="propertyInjectors" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.propertyInjectors"></a>

```typescript
public readonly propertyInjectors: IPropertyInjector[];
```

- *Type:* aws-cdk-lib.IPropertyInjector[]
- *Default:* no PropertyInjectors

A list of IPropertyInjector attached to this Stack.

---

##### `stackName`<sup>Optional</sup> <a name="stackName" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.stackName"></a>

```typescript
public readonly stackName: string;
```

- *Type:* string
- *Default:* Derived from construct path.

Name to deploy the stack with.

---

##### `suppressTemplateIndentation`<sup>Optional</sup> <a name="suppressTemplateIndentation" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.suppressTemplateIndentation"></a>

```typescript
public readonly suppressTemplateIndentation: boolean;
```

- *Type:* boolean
- *Default:* the value of `@aws-cdk/core:suppressTemplateIndentation`, or `false` if that is not set.

Enable this flag to suppress indentation in generated CloudFormation templates.

If not specified, the value of the `@aws-cdk/core:suppressTemplateIndentation`
context key will be used. If that is not specified, then the
default value `false` will be used.

---

##### `synthesizer`<sup>Optional</sup> <a name="synthesizer" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.synthesizer"></a>

```typescript
public readonly synthesizer: IStackSynthesizer;
```

- *Type:* aws-cdk-lib.IStackSynthesizer
- *Default:* The synthesizer specified on `App`, or `DefaultStackSynthesizer` otherwise.

Synthesis method to use while deploying this stack.

The Stack Synthesizer controls aspects of synthesis and deployment,
like how assets are referenced and what IAM roles to use. For more
information, see the README of the main CDK package.

If not specified, the `defaultStackSynthesizer` from `App` will be used.
If that is not specified, `DefaultStackSynthesizer` is used if
`@aws-cdk/core:newStyleStackSynthesis` is set to `true` or the CDK major
version is v2. In CDK v1 `LegacyStackSynthesizer` is the default if no
other synthesizer is specified.

---

##### `tags`<sup>Optional</sup> <a name="tags" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.tags"></a>

```typescript
public readonly tags: {[ key: string ]: string};
```

- *Type:* {[ key: string ]: string}
- *Default:* {}

Tags that will be applied to the Stack.

These tags are applied to the CloudFormation Stack itself. They will not
appear in the CloudFormation template.

However, at deployment time, CloudFormation will apply these tags to all
resources in the stack that support tagging. You will not be able to exempt
resources from tagging (using the `excludeResourceTypes` property of
`Tags.of(...).add()`) for tags applied in this way.

---

##### `terminationProtection`<sup>Optional</sup> <a name="terminationProtection" id="ec2-instance-running-scheduler.EC2InstanceRunningScheduleStackProps.property.terminationProtection"></a>

```typescript
public readonly terminationProtection: boolean;
```

- *Type:* boolean
- *Default:* false

Whether to enable termination protection for this stack.

---

### EventBridgeNotification <a name="EventBridgeNotification" id="ec2-instance-running-scheduler.EventBridgeNotification"></a>

EventBridge custom-bus notification.

The construct grants `events:PutEvents` and does not create the bus or rules.

#### Initializer <a name="Initializer" id="ec2-instance-running-scheduler.EventBridgeNotification.Initializer"></a>

```typescript
import { EventBridgeNotification } from 'ec2-instance-running-scheduler'

const eventBridgeNotification: EventBridgeNotification = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.EventBridgeNotification.property.channel">channel</a></code> | <code>string</code> | Selects an EventBridge custom bus. |
| <code><a href="#ec2-instance-running-scheduler.EventBridgeNotification.property.eventBus">eventBus</a></code> | <code>aws-cdk-lib.aws_events.IEventBus</code> | Existing custom event bus. |

---

##### `channel`<sup>Required</sup> <a name="channel" id="ec2-instance-running-scheduler.EventBridgeNotification.property.channel"></a>

```typescript
public readonly channel: string;
```

- *Type:* string

Selects an EventBridge custom bus.

---

##### `eventBus`<sup>Required</sup> <a name="eventBus" id="ec2-instance-running-scheduler.EventBridgeNotification.property.eventBus"></a>

```typescript
public readonly eventBus: IEventBus;
```

- *Type:* aws-cdk-lib.aws_events.IEventBus

Existing custom event bus.

---

### ResourceWaitLimits <a name="ResourceWaitLimits" id="ec2-instance-running-scheduler.ResourceWaitLimits"></a>

CDK-side limits for per-instance stable-state waiting in the Durable Lambda handler.

Optional fields map to {@link PROCESS_RESOURCE_MAX_LOOP_COUNT_ENV},
{@link PROCESS_RESOURCE_MAX_ELAPSED_SECONDS_ENV}, and
{@link PROCESS_RESOURCE_STATUS_CHANGE_WAIT_SECONDS_ENV} on the running scheduler function.
Prevents abnormal or stuck transitions from running until the Durable execution timeout.

The handler reads the same numbers from its environment and applies them as required limits.

#### Initializer <a name="Initializer" id="ec2-instance-running-scheduler.ResourceWaitLimits.Initializer"></a>

```typescript
import { ResourceWaitLimits } from 'ec2-instance-running-scheduler'

const resourceWaitLimits: ResourceWaitLimits = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.ResourceWaitLimits.property.maxElapsedSeconds">maxElapsedSeconds</a></code> | <code>number</code> | Wait budget in seconds for one instance to stabilize. |
| <code><a href="#ec2-instance-running-scheduler.ResourceWaitLimits.property.maxLoopCount">maxLoopCount</a></code> | <code>number</code> | Maximum describe/wait loop iterations per instance. |
| <code><a href="#ec2-instance-running-scheduler.ResourceWaitLimits.property.statusChangeWaitSeconds">statusChangeWaitSeconds</a></code> | <code>number</code> | Seconds to wait between describe iterations after start/stop or while transitioning. |

---

##### `maxElapsedSeconds`<sup>Optional</sup> <a name="maxElapsedSeconds" id="ec2-instance-running-scheduler.ResourceWaitLimits.property.maxElapsedSeconds"></a>

```typescript
public readonly maxElapsedSeconds: number;
```

- *Type:* number
- *Default:* {@link DEFAULT_MAX_ELAPSED_SECONDS } (1800, 30 minutes)

Wait budget in seconds for one instance to stabilize.

Converted to an attempt count with {@link ResourceWaitLimits.statusChangeWaitSeconds}.

---

##### `maxLoopCount`<sup>Optional</sup> <a name="maxLoopCount" id="ec2-instance-running-scheduler.ResourceWaitLimits.property.maxLoopCount"></a>

```typescript
public readonly maxLoopCount: number;
```

- *Type:* number
- *Default:* {@link DEFAULT_MAX_LOOP_COUNT } (90)

Maximum describe/wait loop iterations per instance.

---

##### `statusChangeWaitSeconds`<sup>Optional</sup> <a name="statusChangeWaitSeconds" id="ec2-instance-running-scheduler.ResourceWaitLimits.property.statusChangeWaitSeconds"></a>

```typescript
public readonly statusChangeWaitSeconds: number;
```

- *Type:* number
- *Default:* {@link DEFAULT_STATUS_CHANGE_WAIT_SECONDS } (20)

Seconds to wait between describe iterations after start/stop or while transitioning.

Lower values detect state changes sooner; higher values reduce DescribeInstances calls.

---

### RunningSchedulerDurableProps <a name="RunningSchedulerDurableProps" id="ec2-instance-running-scheduler.RunningSchedulerDurableProps"></a>

Durable Execution timeout and history retention for the running scheduler Lambda.

#### Initializer <a name="Initializer" id="ec2-instance-running-scheduler.RunningSchedulerDurableProps.Initializer"></a>

```typescript
import { RunningSchedulerDurableProps } from 'ec2-instance-running-scheduler'

const runningSchedulerDurableProps: RunningSchedulerDurableProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerDurableProps.property.executionTimeout">executionTimeout</a></code> | <code>aws-cdk-lib.Duration</code> | Maximum duration of a durable execution. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerDurableProps.property.retentionPeriod">retentionPeriod</a></code> | <code>aws-cdk-lib.Duration</code> | How long to retain durable execution history. |

---

##### `executionTimeout`<sup>Optional</sup> <a name="executionTimeout" id="ec2-instance-running-scheduler.RunningSchedulerDurableProps.property.executionTimeout"></a>

```typescript
public readonly executionTimeout: Duration;
```

- *Type:* aws-cdk-lib.Duration
- *Default:* Duration.hours(2)

Maximum duration of a durable execution.

Increase when many instances are processed with long per-instance waits.

---

##### `retentionPeriod`<sup>Optional</sup> <a name="retentionPeriod" id="ec2-instance-running-scheduler.RunningSchedulerDurableProps.property.retentionPeriod"></a>

```typescript
public readonly retentionPeriod: Duration;
```

- *Type:* aws-cdk-lib.Duration
- *Default:* Duration.days(1)

How long to retain durable execution history.

---

### RunningSchedulerFailureDetectionProps <a name="RunningSchedulerFailureDetectionProps" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetectionProps"></a>

Opt-in failure detection for {@link ec2-instance-running-scheduler.EC2InstanceRunningScheduler }.

Pass as `EC2InstanceRunningSchedulerProps.failureDetection`. Which log failures are
monitored is defined in this module and applied by {@link RunningSchedulerFailureDetection}.

#### Initializer <a name="Initializer" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetectionProps.Initializer"></a>

```typescript
import { RunningSchedulerFailureDetectionProps } from 'ec2-instance-running-scheduler'

const runningSchedulerFailureDetectionProps: RunningSchedulerFailureDetectionProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetectionProps.property.alarmTopic">alarmTopic</a></code> | <code>aws-cdk-lib.aws_sns.ITopic</code> | Existing SNS topic for alarm actions. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetectionProps.property.enabled">enabled</a></code> | <code>boolean</code> | When `true`, creates the failure detection alarms. |

---

##### `alarmTopic`<sup>Optional</sup> <a name="alarmTopic" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetectionProps.property.alarmTopic"></a>

```typescript
public readonly alarmTopic: ITopic;
```

- *Type:* aws-cdk-lib.aws_sns.ITopic

Existing SNS topic for alarm actions.

When omitted, alarms have no SNS actions.

---

##### `enabled`<sup>Optional</sup> <a name="enabled" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetectionProps.property.enabled"></a>

```typescript
public readonly enabled: boolean;
```

- *Type:* boolean

When `true`, creates the failure detection alarms.

---

### RunningSchedulerFailureDetectionResourcesProps <a name="RunningSchedulerFailureDetectionResourcesProps" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetectionResourcesProps"></a>

Lambda and log group monitored by {@link RunningSchedulerFailureDetection}.

Normally `EC2InstanceRunningScheduler` creates this binding. Use directly only when
composing failure detection outside the scheduler construct.

#### Initializer <a name="Initializer" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetectionResourcesProps.Initializer"></a>

```typescript
import { RunningSchedulerFailureDetectionResourcesProps } from 'ec2-instance-running-scheduler'

const runningSchedulerFailureDetectionResourcesProps: RunningSchedulerFailureDetectionResourcesProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetectionResourcesProps.property.logGroup">logGroup</a></code> | <code>aws-cdk-lib.aws_logs.ILogGroup</code> | Application log group used by the scheduler log filters. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetectionResourcesProps.property.runningScheduleFunction">runningScheduleFunction</a></code> | <code>aws-cdk-lib.aws_lambda.IFunction</code> | Running scheduler Lambda whose platform metrics are alarmed. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerFailureDetectionResourcesProps.property.alarmTopic">alarmTopic</a></code> | <code>aws-cdk-lib.aws_sns.ITopic</code> | Existing SNS topic for alarm actions. |

---

##### `logGroup`<sup>Required</sup> <a name="logGroup" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetectionResourcesProps.property.logGroup"></a>

```typescript
public readonly logGroup: ILogGroup;
```

- *Type:* aws-cdk-lib.aws_logs.ILogGroup

Application log group used by the scheduler log filters.

---

##### `runningScheduleFunction`<sup>Required</sup> <a name="runningScheduleFunction" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetectionResourcesProps.property.runningScheduleFunction"></a>

```typescript
public readonly runningScheduleFunction: IFunction;
```

- *Type:* aws-cdk-lib.aws_lambda.IFunction

Running scheduler Lambda whose platform metrics are alarmed.

---

##### `alarmTopic`<sup>Optional</sup> <a name="alarmTopic" id="ec2-instance-running-scheduler.RunningSchedulerFailureDetectionResourcesProps.property.alarmTopic"></a>

```typescript
public readonly alarmTopic: ITopic;
```

- *Type:* aws-cdk-lib.aws_sns.ITopic

Existing SNS topic for alarm actions.

When omitted, alarms have no SNS actions.

---

### RunningSchedulerLogGroupProps <a name="RunningSchedulerLogGroupProps" id="ec2-instance-running-scheduler.RunningSchedulerLogGroupProps"></a>

CloudWatch Logs settings for the running scheduler function log group.

#### Initializer <a name="Initializer" id="ec2-instance-running-scheduler.RunningSchedulerLogGroupProps.Initializer"></a>

```typescript
import { RunningSchedulerLogGroupProps } from 'ec2-instance-running-scheduler'

const runningSchedulerLogGroupProps: RunningSchedulerLogGroupProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerLogGroupProps.property.removalPolicy">removalPolicy</a></code> | <code>aws-cdk-lib.RemovalPolicy</code> | Removal policy for the log group. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerLogGroupProps.property.retention">retention</a></code> | <code>aws-cdk-lib.aws_logs.RetentionDays</code> | How long to retain application logs. |

---

##### `removalPolicy`<sup>Optional</sup> <a name="removalPolicy" id="ec2-instance-running-scheduler.RunningSchedulerLogGroupProps.property.removalPolicy"></a>

```typescript
public readonly removalPolicy: RemovalPolicy;
```

- *Type:* aws-cdk-lib.RemovalPolicy
- *Default:* RemovalPolicy.RETAIN_ON_UPDATE_OR_DELETE

Removal policy for the log group.

A failed create deletes the log group. After a successful create, stack
deletion and replacement keep the logs.

---

##### `retention`<sup>Optional</sup> <a name="retention" id="ec2-instance-running-scheduler.RunningSchedulerLogGroupProps.property.retention"></a>

```typescript
public readonly retention: RetentionDays;
```

- *Type:* aws-cdk-lib.aws_logs.RetentionDays
- *Default:* RetentionDays.THREE_MONTHS

How long to retain application logs.

---

### RunningSchedulerRuntimeProps <a name="RunningSchedulerRuntimeProps" id="ec2-instance-running-scheduler.RunningSchedulerRuntimeProps"></a>

Lambda invoke settings and bounded parallelism for the running scheduler function.

Increase {@link memorySize} and {@link maxConcurrency} when a single invocation targets
many instances.

#### Initializer <a name="Initializer" id="ec2-instance-running-scheduler.RunningSchedulerRuntimeProps.Initializer"></a>

```typescript
import { RunningSchedulerRuntimeProps } from 'ec2-instance-running-scheduler'

const runningSchedulerRuntimeProps: RunningSchedulerRuntimeProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerRuntimeProps.property.maxConcurrency">maxConcurrency</a></code> | <code>number</code> | Maximum number of instances processed in parallel by the durable `map`. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerRuntimeProps.property.memorySize">memorySize</a></code> | <code>number</code> | Memory allocated to the running scheduler Lambda, in MB. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerRuntimeProps.property.timeout">timeout</a></code> | <code>aws-cdk-lib.Duration</code> | Invoke timeout for the Lambda function (not the durable execution timeout). |

---

##### `maxConcurrency`<sup>Optional</sup> <a name="maxConcurrency" id="ec2-instance-running-scheduler.RunningSchedulerRuntimeProps.property.maxConcurrency"></a>

```typescript
public readonly maxConcurrency: number;
```

- *Type:* number
- *Default:* {@link DEFAULT_MAX_CONCURRENCY } (10)

Maximum number of instances processed in parallel by the durable `map`.

---

##### `memorySize`<sup>Optional</sup> <a name="memorySize" id="ec2-instance-running-scheduler.RunningSchedulerRuntimeProps.property.memorySize"></a>

```typescript
public readonly memorySize: number;
```

- *Type:* number
- *Default:* 512

Memory allocated to the running scheduler Lambda, in MB.

---

##### `timeout`<sup>Optional</sup> <a name="timeout" id="ec2-instance-running-scheduler.RunningSchedulerRuntimeProps.property.timeout"></a>

```typescript
public readonly timeout: Duration;
```

- *Type:* aws-cdk-lib.Duration
- *Default:* Duration.minutes(15)

Invoke timeout for the Lambda function (not the durable execution timeout).

AWS Lambda's maximum invoke timeout is 15 minutes. Durable waits can continue
beyond this via {@link RunningSchedulerDurableProps.executionTimeout}.

---

### RunningSchedulerSaturationDetectionProps <a name="RunningSchedulerSaturationDetectionProps" id="ec2-instance-running-scheduler.RunningSchedulerSaturationDetectionProps"></a>

Opt-in saturation detection for the EC2 instance running scheduler.

Pass as `EC2InstanceRunningSchedulerProps.saturationDetection`.

#### Initializer <a name="Initializer" id="ec2-instance-running-scheduler.RunningSchedulerSaturationDetectionProps.Initializer"></a>

```typescript
import { RunningSchedulerSaturationDetectionProps } from 'ec2-instance-running-scheduler'

const runningSchedulerSaturationDetectionProps: RunningSchedulerSaturationDetectionProps = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerSaturationDetectionProps.property.alarmTopic">alarmTopic</a></code> | <code>aws-cdk-lib.aws_sns.ITopic</code> | Existing SNS topic for alarm actions. |
| <code><a href="#ec2-instance-running-scheduler.RunningSchedulerSaturationDetectionProps.property.enabled">enabled</a></code> | <code>boolean</code> | When `true`, creates the Duration saturation alarms. |

---

##### `alarmTopic`<sup>Optional</sup> <a name="alarmTopic" id="ec2-instance-running-scheduler.RunningSchedulerSaturationDetectionProps.property.alarmTopic"></a>

```typescript
public readonly alarmTopic: ITopic;
```

- *Type:* aws-cdk-lib.aws_sns.ITopic

Existing SNS topic for alarm actions.

When omitted, alarms have no SNS actions.

---

##### `enabled`<sup>Optional</sup> <a name="enabled" id="ec2-instance-running-scheduler.RunningSchedulerSaturationDetectionProps.property.enabled"></a>

```typescript
public readonly enabled: boolean;
```

- *Type:* boolean

When `true`, creates the Duration saturation alarms.

---

### Schedule <a name="Schedule" id="ec2-instance-running-scheduler.Schedule"></a>

Cron-style schedule configuration for start/stop actions.

#### Initializer <a name="Initializer" id="ec2-instance-running-scheduler.Schedule.Initializer"></a>

```typescript
import { Schedule } from 'ec2-instance-running-scheduler'

const schedule: Schedule = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.Schedule.property.timezone">timezone</a></code> | <code>aws-cdk-lib.TimeZone</code> | Time zone for the schedule (e.g. ETC_UTC). |
| <code><a href="#ec2-instance-running-scheduler.Schedule.property.hour">hour</a></code> | <code>string</code> | Cron hour (0–23). |
| <code><a href="#ec2-instance-running-scheduler.Schedule.property.minute">minute</a></code> | <code>string</code> | Cron minute (0–59). |
| <code><a href="#ec2-instance-running-scheduler.Schedule.property.week">week</a></code> | <code>string</code> | Cron day of week (e.g. MON-FRI). |

---

##### `timezone`<sup>Required</sup> <a name="timezone" id="ec2-instance-running-scheduler.Schedule.property.timezone"></a>

```typescript
public readonly timezone: TimeZone;
```

- *Type:* aws-cdk-lib.TimeZone

Time zone for the schedule (e.g. ETC_UTC).

---

##### `hour`<sup>Optional</sup> <a name="hour" id="ec2-instance-running-scheduler.Schedule.property.hour"></a>

```typescript
public readonly hour: string;
```

- *Type:* string

Cron hour (0–23).

---

##### `minute`<sup>Optional</sup> <a name="minute" id="ec2-instance-running-scheduler.Schedule.property.minute"></a>

```typescript
public readonly minute: string;
```

- *Type:* string

Cron minute (0–59).

---

##### `week`<sup>Optional</sup> <a name="week" id="ec2-instance-running-scheduler.Schedule.property.week"></a>

```typescript
public readonly week: string;
```

- *Type:* string

Cron day of week (e.g. MON-FRI).

---

### SlackNotification <a name="SlackNotification" id="ec2-instance-running-scheduler.SlackNotification"></a>

Slack notification. The construct grants secret read and attaches the Parameters and Secrets extension.

The secret JSON must contain non-empty `token` and `channel` strings.

#### Initializer <a name="Initializer" id="ec2-instance-running-scheduler.SlackNotification.Initializer"></a>

```typescript
import { SlackNotification } from 'ec2-instance-running-scheduler'

const slackNotification: SlackNotification = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.SlackNotification.property.channel">channel</a></code> | <code>string</code> | Selects Slack. |
| <code><a href="#ec2-instance-running-scheduler.SlackNotification.property.slackSecretName">slackSecretName</a></code> | <code>string</code> | Name of the Secrets Manager secret containing Slack `token` and `channel`. |

---

##### `channel`<sup>Required</sup> <a name="channel" id="ec2-instance-running-scheduler.SlackNotification.property.channel"></a>

```typescript
public readonly channel: string;
```

- *Type:* string

Selects Slack.

---

##### `slackSecretName`<sup>Required</sup> <a name="slackSecretName" id="ec2-instance-running-scheduler.SlackNotification.property.slackSecretName"></a>

```typescript
public readonly slackSecretName: string;
```

- *Type:* string

Name of the Secrets Manager secret containing Slack `token` and `channel`.

---

### SnsNotification <a name="SnsNotification" id="ec2-instance-running-scheduler.SnsNotification"></a>

Amazon SNS notification. The construct grants `sns:Publish` on {@link topic} and does not create the topic.

Email subscriptions receive one plain-text message per run. HTML is not used.

#### Initializer <a name="Initializer" id="ec2-instance-running-scheduler.SnsNotification.Initializer"></a>

```typescript
import { SnsNotification } from 'ec2-instance-running-scheduler'

const snsNotification: SnsNotification = { ... }
```

#### Properties <a name="Properties" id="Properties"></a>

| **Name** | **Type** | **Description** |
| --- | --- | --- |
| <code><a href="#ec2-instance-running-scheduler.SnsNotification.property.channel">channel</a></code> | <code>string</code> | Selects Amazon SNS. |
| <code><a href="#ec2-instance-running-scheduler.SnsNotification.property.topic">topic</a></code> | <code>aws-cdk-lib.aws_sns.ITopic</code> | Existing topic. |

---

##### `channel`<sup>Required</sup> <a name="channel" id="ec2-instance-running-scheduler.SnsNotification.property.channel"></a>

```typescript
public readonly channel: string;
```

- *Type:* string

Selects Amazon SNS.

---

##### `topic`<sup>Required</sup> <a name="topic" id="ec2-instance-running-scheduler.SnsNotification.property.topic"></a>

```typescript
public readonly topic: ITopic;
```

- *Type:* aws-cdk-lib.aws_sns.ITopic

Existing topic.

Attach an email subscription on this topic to deliver mail.

---



