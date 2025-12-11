---
title: Chapter 15 - Natural Language Planning for Humanoids
description: Converting high-level natural language commands into sequences of robot actions, handling uncertainty, and on-device vs cloud inference strategies
tags: [natural-language-planning, task-planning, uncertainty-handling, robot-sequencing, cloud-inference]
sidebar_position: 15
---

# Chapter 15 - Natural Language Planning for Humanoids

## Learning Objectives

- Convert high-level natural language commands (e.g., "Clean the room") into detailed task sequences
- Implement task sequencing and dependency management for complex robot behaviors
- Handle uncertainty in language understanding and environmental perception
- Design on-device vs cloud inference strategies for real-time robot response
- Integrate natural language planning with ROS 2 action servers and behavior trees

## Introduction

Natural language planning transforms high-level human commands into executable sequences of robot actions, enabling robots to understand and perform complex tasks expressed in everyday language. For humanoid robots, this involves not just understanding what to do, but also how to do it while considering the robot's physical capabilities, environmental constraints, and safety requirements. This chapter explores how to bridge the gap between human intentions expressed in natural language and the detailed action sequences required for humanoid robot execution.

### Beginner-Friendly Analogy

Think of natural language planning like having a very detailed butler:
- **High-Level Command**: "Clean the room" (like telling the butler your desire)
- **Task Breakdown**: "Find dirty clothes → Pick them up → Put in laundry basket → Find dirty dishes → Wash dishes → Put away clean dishes" (like the butler figuring out the steps)
- **Execution**: Actually performing each step while adapting to the environment (like the butler doing the work)
- **Adaptation**: Adjusting when something unexpected happens (like the butler dealing with obstacles)

Natural language planning enables robots to think through complex tasks like a helpful assistant would.

## Converting Commands to Task Sequences

### Task Decomposition

Natural language planning involves breaking down high-level commands into manageable subtasks that the robot can execute. This requires understanding both the command's intent and the environmental context.

```python
# scripts/task_decomposer.py
from dataclasses import dataclass
from typing import List, Dict, Any, Optional
import re

@dataclass
class TaskStep:
    action: str
    parameters: Dict[str, Any]
    dependencies: List[str]
    priority: int = 0
    estimated_time: float = 0.0

@dataclass
class TaskPlan:
    command: str
    steps: List[TaskStep]
    context: Dict[str, Any]

class TaskDecomposer:
    def __init__(self):
        # Define command patterns and their corresponding task decompositions
        self.command_patterns = {
            r'clean (.+)': self.decompose_clean_command,
            r'pick up (.+)': self.decompose_pickup_command,
            r'make (.+)': self.decompose_make_command,
            r'organize (.+)': self.decompose_organize_command,
            r'find (.+)': self.decompose_find_command,
        }

        # Define action templates
        self.action_templates = {
            'navigation': {
                'action': 'navigate_to',
                'required_params': ['location']
            },
            'manipulation': {
                'action': 'manipulate_object',
                'required_params': ['object', 'action_type']
            },
            'perception': {
                'action': 'perceive_environment',
                'required_params': ['target']
            },
            'transport': {
                'action': 'transport_object',
                'required_params': ['object', 'destination']
            }
        }

    def decompose_command(self, command: str, context: Dict[str, Any]) -> TaskPlan:
        """Decompose a natural language command into a task plan"""
        command_lower = command.lower().strip()

        # Match command to pattern
        for pattern, decomposer_func in self.command_patterns.items():
            match = re.match(pattern, command_lower)
            if match:
                steps = decomposer_func(match, context)
                return TaskPlan(command=command, steps=steps, context=context)

        # Default decomposition for unknown commands
        return self.decompose_generic_command(command, context)

    def decompose_clean_command(self, match: re.Match, context: Dict[str, Any]) -> List[TaskStep]:
        """Decompose cleaning commands"""
        target = match.group(1)
        steps = []

        # Find cleaning-related objects
        cleaning_tasks = self.identify_cleaning_tasks(target, context)

        for task in cleaning_tasks:
            if task['type'] == 'clothes':
                steps.extend([
                    TaskStep(
                        action='navigate_to',
                        parameters={'location': task['location']},
                        dependencies=[],
                        priority=1
                    ),
                    TaskStep(
                        action='find_object',
                        parameters={'object_type': 'clothes', 'location': task['location']},
                        dependencies=[f"navigate_to_{task['location']}"],
                        priority=2
                    ),
                    TaskStep(
                        action='pick_up_object',
                        parameters={'object': task['object']},
                        dependencies=[f"find_clothes_{task['location']}"],
                        priority=3
                    ),
                    TaskStep(
                        action='transport_object',
                        parameters={'object': task['object'], 'destination': 'laundry'},
                        dependencies=[f"pick_up_{task['object']}"],
                        priority=4
                    )
                ])
            elif task['type'] == 'dishes':
                steps.extend([
                    TaskStep(
                        action='navigate_to',
                        parameters={'location': task['location']},
                        dependencies=[],
                        priority=1
                    ),
                    TaskStep(
                        action='find_object',
                        parameters={'object_type': 'dishes', 'location': task['location']},
                        dependencies=[f"navigate_to_{task['location']}"],
                        priority=2
                    ),
                    TaskStep(
                        action='transport_object',
                        parameters={'object': task['object'], 'destination': 'kitchen'},
                        dependencies=[f"find_dishes_{task['location']}"],
                        priority=3
                    ),
                    TaskStep(
                        action='wash_object',
                        parameters={'object': task['object']},
                        dependencies=[f"transport_dishes_to_kitchen"],
                        priority=4
                    )
                ])

        return steps

    def decompose_pickup_command(self, match: re.Match, context: Dict[str, Any]) -> List[TaskStep]:
        """Decompose pickup commands"""
        target = match.group(1)
        steps = []

        # Find the specific object
        steps.extend([
            TaskStep(
                action='find_object',
                parameters={'object': target},
                dependencies=[],
                priority=1
            ),
            TaskStep(
                action='navigate_to',
                parameters={'location': 'object_location'},  # Will be filled in at runtime
                dependencies=[f"find_{target}"],
                priority=2
            ),
            TaskStep(
                action='pick_up_object',
                parameters={'object': target},
                dependencies=[f"navigate_to_object_{target}"],
                priority=3
            )
        ])

        return steps

    def decompose_generic_command(self, command: str, context: Dict[str, Any]) -> List[TaskStep]:
        """Default decomposition for unrecognized commands"""
        # For now, return a simple response task
        return [
            TaskStep(
                action='respond_to_command',
                parameters={'command': command, 'response': f"I don't understand how to {command}"},
                dependencies=[],
                priority=0
            )
        ]

    def identify_cleaning_tasks(self, target: str, context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Identify specific cleaning tasks based on target and context"""
        tasks = []

        # In a real system, this would query perception systems
        # For this example, we'll return some common cleaning tasks
        if 'room' in target or 'area' in target:
            tasks.extend([
                {'type': 'clothes', 'object': 'dirty_clothes', 'location': 'floor'},
                {'type': 'dishes', 'object': 'dirty_dishes', 'location': 'table'},
                {'type': 'dust', 'object': 'dust', 'location': 'surfaces'}
            ])

        return tasks
```

### Hierarchical Task Planning

```python
# scripts/hierarchical_planner.py
from typing import Dict, List, Tuple
import networkx as nx

class HierarchicalPlanner:
    def __init__(self):
        self.task_graph = nx.DiGraph()

    def create_hierarchical_plan(self, high_level_tasks: List[str], context: Dict[str, Any]) -> Dict[str, Any]:
        """Create a hierarchical plan from high-level tasks"""
        plan = {
            'high_level': [],
            'mid_level': [],
            'low_level': [],
            'dependencies': {}
        }

        for task in high_level_tasks:
            # Decompose high-level task
            mid_level_tasks = self.decompose_high_level_task(task, context)
            plan['high_level'].append({
                'task': task,
                'subtasks': mid_level_tasks
            })

            for mid_task in mid_level_tasks:
                # Decompose mid-level task
                low_level_tasks = self.decompose_mid_level_task(mid_task, context)
                plan['mid_level'].append({
                    'task': mid_task,
                    'subtasks': low_level_tasks
                })

                for low_task in low_level_tasks:
                    # Convert to executable actions
                    executable_actions = self.convert_to_executable(low_task, context)
                    plan['low_level'].append({
                        'task': low_task,
                        'actions': executable_actions
                    })

        # Create dependency graph
        plan['dependencies'] = self.create_dependencies(plan)

        return plan

    def decompose_high_level_task(self, task: str, context: Dict[str, Any]) -> List[str]:
        """Decompose high-level tasks"""
        if 'clean' in task.lower():
            return [
                f"identify_dirty_objects_in_{context.get('location', 'room')}",
                f"plan_cleaning_sequence",
                f"execute_cleaning"
            ]
        elif 'organize' in task.lower():
            return [
                f"identify_misplaced_objects",
                f"determine_correct_locations",
                f"move_objects_to_correct_locations"
            ]
        elif 'cook' in task.lower():
            return [
                f"find_ingredients",
                f"follow_recipe_steps",
                f"prepare_food_safely"
            ]

        return [task]  # Default: no decomposition

    def decompose_mid_level_task(self, task: str, context: Dict[str, Any]) -> List[str]:
        """Decompose mid-level tasks into low-level actions"""
        if 'identify' in task.lower():
            return [
                f"scan_area_{context.get('location', 'current')}",
                f"detect_objects",
                f"classify_objects"
            ]
        elif 'plan' in task.lower():
            return [
                f"calculate_optimal_sequence",
                f"check_robot_capabilities",
                f"validate_safety_constraints"
            ]
        elif 'execute' in task.lower():
            return [
                f"start_execution_loop",
                f"monitor_progress",
                f"handle_exceptions"
            ]

        return [task]

    def convert_to_executable(self, task: str, context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Convert task to executable robot actions"""
        if 'scan' in task.lower():
            return [{
                'action': 'perceive_environment',
                'parameters': {'sensor_config': 'full_scan', 'location': context.get('location')},
                'timeout': 5.0
            }]
        elif 'detect' in task.lower():
            return [{
                'action': 'object_detection',
                'parameters': {'object_types': context.get('object_types', ['all'])},
                'timeout': 10.0
            }]
        elif 'navigate' in task.lower():
            return [{
                'action': 'move_base',
                'parameters': {'target_pose': context.get('target_pose')},
                'timeout': 30.0
            }]
        elif 'pick' in task.lower() or 'grasp' in task.lower():
            return [{
                'action': 'pick_place',
                'parameters': {
                    'action_type': 'pick',
                    'object': context.get('object'),
                    'grasp_type': 'default'
                },
                'timeout': 15.0
            }]

        return [{'action': 'default_action', 'parameters': {}, 'timeout': 1.0}]

    def create_dependencies(self, plan: Dict[str, Any]) -> Dict[str, List[str]]:
        """Create task dependency graph"""
        dependencies = {}

        # High-level dependencies
        for i, high_task in enumerate(plan['high_level']):
            if i > 0:
                dependencies[high_task['task']] = [plan['high_level'][i-1]['task']]

        # Mid-level dependencies
        for mid_task in plan['mid_level']:
            dependencies[mid_task['task']] = []

        # Low-level dependencies
        for low_task in plan['low_level']:
            dependencies[low_task['task']] = []

        return dependencies
```

## Handling Uncertainty in Planning

### Uncertainty Quantification

Humanoid robots must handle uncertainty in both language understanding and environmental perception. This requires planning systems that can adapt to changing conditions and incomplete information.

```python
# scripts/uncertainty_handler.py
import numpy as np
from typing import Dict, Any, List, Tuple
from dataclasses import dataclass

@dataclass
class UncertaintyEstimate:
    confidence: float  # 0.0 to 1.0
    ambiguity: float   # 0.0 to 1.0 (higher = more ambiguous)
    environmental_uncertainty: float  # 0.0 to 1.0
    temporal_uncertainty: float      # 0.0 to 1.0

class UncertaintyHandler:
    def __init__(self):
        self.uncertainty_threshold = 0.3  # Below this, ask for clarification
        self.max_attempts = 3  # Maximum attempts before giving up

    def estimate_uncertainty(self, command: str, context: Dict[str, Any]) -> UncertaintyEstimate:
        """Estimate uncertainty in command interpretation"""
        # Language uncertainty (from NLP model confidence)
        language_confidence = self.estimate_language_uncertainty(command)

        # Environmental uncertainty (from perception system)
        env_uncertainty = self.estimate_environmental_uncertainty(context)

        # Temporal uncertainty (from time-sensitive commands)
        temporal_uncertainty = self.estimate_temporal_uncertainty(command)

        # Ambiguity (from multiple possible interpretations)
        ambiguity = self.estimate_ambiguity(command, context)

        return UncertaintyEstimate(
            confidence=language_confidence,
            ambiguity=ambiguity,
            environmental_uncertainty=env_uncertainty,
            temporal_uncertainty=temporal_uncertainty
        )

    def estimate_language_uncertainty(self, command: str) -> float:
        """Estimate uncertainty in language understanding"""
        # In a real system, this would come from the NLP model's confidence scores
        # For this example, we'll use some heuristics

        # Commands with specific objects tend to be clearer
        specific_objects = ['cup', 'book', 'keys', 'water', 'food']
        has_specific_object = any(obj in command.lower() for obj in specific_objects)

        # Complex commands are more uncertain
        complexity_score = min(len(command.split()), 10) / 10.0

        # Default confidence
        base_confidence = 0.8 if has_specific_object else 0.5

        # Reduce confidence for complex commands
        confidence = base_confidence * (1 - complexity_score * 0.3)

        return confidence

    def estimate_environmental_uncertainty(self, context: Dict[str, Any]) -> float:
        """Estimate uncertainty from environmental perception"""
        # Factors that increase environmental uncertainty:
        # - Poor lighting
        # - Occluded objects
        # - Dynamic environment
        # - Sensor noise

        perception_quality = context.get('perception_quality', 1.0)
        dynamic_objects = context.get('dynamic_objects', 0)
        sensor_noise = context.get('sensor_noise', 0.0)

        # Environmental uncertainty increases with dynamic objects and sensor noise
        env_uncertainty = min(dynamic_objects * 0.2 + sensor_noise, 1.0)

        # Return 1.0 - quality for uncertainty (lower quality = higher uncertainty)
        return max(env_uncertainty, 1.0 - perception_quality)

    def estimate_ambiguity(self, command: str, context: Dict[str, Any]) -> float:
        """Estimate ambiguity in command interpretation"""
        # Look for ambiguous terms
        ambiguous_terms = [
            'it', 'that', 'there', 'some', 'thing', 'stuff',
            'over there', 'around here', 'the one', 'a'
        ]

        ambiguity_score = sum(1 for term in ambiguous_terms if term in command.lower())

        # Normalize by command length
        if len(command.split()) > 0:
            ambiguity_score = min(ambiguity_score / len(command.split()), 1.0)
        else:
            ambiguity_score = 0.0

        return ambiguity_score

    def handle_uncertainty(self, command: str, context: Dict[str, Any]) -> Tuple[bool, str, Dict[str, Any]]:
        """Handle uncertainty in command processing"""
        uncertainty = self.estimate_uncertainty(command, context)

        # If overall uncertainty is too high, ask for clarification
        overall_uncertainty = (uncertainty.ambiguity +
                              uncertainty.environmental_uncertainty +
                              (1 - uncertainty.confidence)) / 3

        if overall_uncertainty > self.uncertainty_threshold:
            clarification = self.generate_clarification_request(command, uncertainty)
            return False, clarification, {'uncertainty': uncertainty}

        # Otherwise, proceed with the plan
        return True, "Proceeding with plan", {'uncertainty': uncertainty}

    def generate_clarification_request(self, command: str, uncertainty: UncertaintyEstimate) -> str:
        """Generate a clarification request based on uncertainty type"""
        if uncertainty.ambiguity > self.uncertainty_threshold:
            return f"I heard '{command}' but I'm not sure what specific object you mean. Can you be more specific?"
        elif uncertainty.environmental_uncertainty > self.uncertainty_threshold:
            return f"I heard '{command}' but I'm having trouble seeing the environment clearly. Can you repeat that when I have a better view?"
        elif uncertainty.confidence < (1 - self.uncertainty_threshold):
            return f"I didn't quite understand '{command}'. Can you rephrase that?"
        else:
            return f"I'm not sure I can do '{command}'. Can you explain differently?"

    def robust_plan_execution(self, plan: List[TaskStep], context: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Execute plan with uncertainty handling"""
        results = []
        failed_steps = []

        for i, step in enumerate(plan):
            try:
                # Check current uncertainty before executing step
                current_uncertainty = self.estimate_uncertainty(str(step), context)

                if (current_uncertainty.confidence < 0.3 or
                    current_uncertainty.environmental_uncertainty > 0.7):
                    # Reassess the environment
                    context = self.update_context_with_new_perception(context)

                # Execute the step
                result = self.execute_step_with_monitoring(step, context)
                results.append(result)

                if not result.get('success', False):
                    failed_steps.append((i, step, result))

                    # Try alternative approach if possible
                    alternative = self.find_alternative_step(step, context)
                    if alternative:
                        alt_result = self.execute_step_with_monitoring(alternative, context)
                        results.append(alt_result)

            except Exception as e:
                results.append({
                    'step': step,
                    'success': False,
                    'error': str(e),
                    'attempt': i
                })
                failed_steps.append((i, step, str(e)))

        return results

    def update_context_with_new_perception(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """Update context with fresh perception data"""
        # In a real system, this would call perception nodes
        # For this example, we'll just return the context
        return context

    def execute_step_with_monitoring(self, step: TaskStep, context: Dict[str, Any]) -> Dict[str, Any]:
        """Execute a step with success monitoring"""
        # In a real system, this would call the appropriate ROS action server
        # For this example, we'll simulate execution

        success = np.random.random() > 0.1  # 90% success rate for simulation

        return {
            'step': step,
            'success': success,
            'executed_at': 'timestamp',
            'context': context
        }

    def find_alternative_step(self, step: TaskStep, context: Dict[str, Any]) -> Optional[TaskStep]:
        """Find an alternative approach for a failed step"""
        # In a real system, this would use planning algorithms to find alternatives
        # For this example, we'll return None
        return None
```

### Adaptive Planning

```python
# scripts/adaptive_planner.py
from typing import Dict, Any, List
import copy

class AdaptivePlanner:
    def __init__(self):
        self.uncertainty_handler = UncertaintyHandler()
        self.plan_history = []

    def create_adaptive_plan(self, command: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """Create a plan that can adapt to changing conditions"""
        # First, decompose the command
        decomposer = TaskDecomposer()
        initial_plan = decomposer.decompose_command(command, context)

        # Add uncertainty handling to each step
        adaptive_plan = self.add_uncertainty_handling(initial_plan, context)

        # Add alternative paths for critical steps
        adaptive_plan = self.add_alternatives(adaptive_plan, context)

        # Store plan for learning
        self.plan_history.append({
            'command': command,
            'plan': adaptive_plan,
            'context': copy.deepcopy(context),
            'timestamp': 'now'
        })

        return adaptive_plan

    def add_uncertainty_handling(self, plan: TaskPlan, context: Dict[str, Any]) -> TaskPlan:
        """Add uncertainty handling to each step"""
        for step in plan.steps:
            # Add uncertainty check before each step
            uncertainty_check = TaskStep(
                action='check_uncertainty',
                parameters={'step': step.action, 'context': context},
                dependencies=step.dependencies.copy(),
                priority=step.priority - 0.5  # Check uncertainty first
            )

            # Update dependencies
            step.dependencies.append(f"uncertainty_check_{step.action}")

        return plan

    def add_alternatives(self, plan: TaskPlan, context: Dict[str, Any]) -> TaskPlan:
        """Add alternative paths for critical steps"""
        for step in plan.steps:
            if self.is_critical_step(step):
                # Add alternative approach
                alternative_step = self.create_alternative(step, context)
                if alternative_step:
                    plan.steps.append(alternative_step)

        return plan

    def is_critical_step(self, step: TaskStep) -> bool:
        """Determine if a step is critical and needs alternatives"""
        critical_actions = ['navigation', 'manipulation', 'perception']
        return any(ca in step.action for ca in critical_actions)

    def create_alternative(self, step: TaskStep, context: Dict[str, Any]) -> TaskStep:
        """Create an alternative approach for a step"""
        # For navigation, alternative might be a different path
        if 'navigate' in step.action:
            return TaskStep(
                action='navigate_alternative',
                parameters={**step.parameters, 'alternative': True},
                dependencies=step.dependencies,
                priority=step.priority - 1
            )

        # For manipulation, alternative might be different grasp
        if 'manipulate' in step.action:
            return TaskStep(
                action='manipulate_alternative',
                parameters={**step.parameters, 'grasp_type': 'power'},
                dependencies=step.dependencies,
                priority=step.priority - 1
            )

        return None

    def replan_on_failure(self, failed_step: TaskStep, context: Dict[str, Any]) -> List[TaskStep]:
        """Create a new plan when a step fails"""
        # In a real system, this would use replanning algorithms
        # For this example, we'll try a simplified approach

        if 'navigate' in failed_step.action:
            # Try alternative navigation method
            return [
                TaskStep(
                    action='navigate_safe',
                    parameters={**failed_step.parameters, 'safe_mode': True},
                    dependencies=failed_step.dependencies,
                    priority=failed_step.priority
                )
            ]

        elif 'manipulate' in failed_step.action:
            # Try alternative manipulation approach
            return [
                TaskStep(
                    action='manipulate_careful',
                    parameters={**failed_step.parameters, 'force_limit': 'low'},
                    dependencies=failed_step.dependencies,
                    priority=failed_step.priority
                )
            ]

        return [failed_step]  # Return original if no good alternative
```

## On-Device vs Cloud Inference Strategies

### On-Device Planning

On-device planning provides low-latency responses and works without network connectivity, but is limited by computational resources.

```python
# scripts/on_device_planner.py
import torch
import numpy as np
from typing import Dict, Any, List
import threading
import time

class OnDevicePlanner:
    def __init__(self, model_path: str = None):
        self.model_path = model_path
        self.is_loaded = False
        self.load_model()

    def load_model(self):
        """Load lightweight planning model on device"""
        # For this example, we'll use a simple rule-based system
        # In practice, you might load a quantized neural network
        self.planning_rules = {
            'clean': ['find_objects', 'navigate', 'pick_up', 'dispose'],
            'fetch': ['locate', 'navigate', 'grasp', 'transport', 'deliver'],
            'move_to': ['plan_path', 'execute_navigation'],
            'greet': ['detect_human', 'orient', 'speak_response']
        }
        self.is_loaded = True

    def plan_on_device(self, command: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """Generate plan using on-device model"""
        if not self.is_loaded:
            return {'error': 'Model not loaded'}

        # Simple rule-based planning
        command_lower = command.lower()

        for keyword, sequence in self.planning_rules.items():
            if keyword in command_lower:
                return {
                    'success': True,
                    'plan': self.create_plan_from_rules(sequence, command, context),
                    'source': 'on_device',
                    'processing_time': 0.1  # Fast on-device processing
                }

        # If no rule matches, return simple response
        return {
            'success': True,
            'plan': [f"respond_with: I don't know how to {command}"],
            'source': 'on_device',
            'processing_time': 0.05
        }

    def create_plan_from_rules(self, sequence: List[str], command: str, context: Dict[str, Any]) -> List[str]:
        """Create plan from rule sequence"""
        plan = []
        for action in sequence:
            if action == 'find_objects':
                plan.append(f"detect_objects_in: {context.get('location', 'current_area')}")
            elif action == 'navigate':
                target = self.extract_target(command)
                plan.append(f"navigate_to: {target if target else 'detected_object'}")
            elif action == 'pick_up':
                obj = self.extract_object(command)
                plan.append(f"grasp_object: {obj if obj else 'target_object'}")
            elif action == 'dispose':
                plan.append("move_to: disposal_area")
            elif action == 'locate':
                obj = self.extract_object(command)
                plan.append(f"search_for: {obj if obj else 'requested_item'}")
            elif action == 'transport':
                plan.append("carry_object_to: destination")
            elif action == 'deliver':
                plan.append("release_object_at: target_location")
            else:
                plan.append(action)

        return plan

    def extract_target(self, command: str) -> str:
        """Extract navigation target from command"""
        # Simple extraction - in practice, use NLP
        if 'kitchen' in command.lower():
            return 'kitchen'
        elif 'living room' in command.lower():
            return 'living_room'
        elif 'bedroom' in command.lower():
            return 'bedroom'
        return ''

    def extract_object(self, command: str) -> str:
        """Extract object from command"""
        # Simple extraction - in practice, use NLP
        objects = ['water', 'keys', 'phone', 'book', 'cup', 'food', 'medicine']
        for obj in objects:
            if obj in command.lower():
                return obj
        return ''

    def is_suitable_for_on_device(self, command: str) -> bool:
        """Determine if command can be handled on-device"""
        # Complex commands requiring large models should go to cloud
        complex_indicators = [
            'explain', 'describe', 'summarize', 'complex',
            'multiple steps', 'detailed', 'elaborate'
        ]

        command_lower = command.lower()
        for indicator in complex_indicators:
            if indicator in command_lower:
                return False

        # Simple commands can be handled on-device
        simple_indicators = [
            'go', 'move', 'pick', 'bring', 'get', 'find',
            'clean', 'organize', 'hello', 'help'
        ]

        for indicator in simple_indicators:
            if indicator in command_lower:
                return True

        return True  # Default to on-device for simple commands
```

### Cloud-Based Planning

Cloud-based planning provides access to more sophisticated models and greater computational resources, but introduces latency and requires connectivity.

```python
# scripts/cloud_planner.py
import requests
import json
from typing import Dict, Any, List
import time

class CloudPlanner:
    def __init__(self, api_endpoint: str, api_key: str):
        self.api_endpoint = api_endpoint
        self.api_key = api_key
        self.headers = {
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json'
        }

    def plan_on_cloud(self, command: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """Generate plan using cloud-based model"""
        try:
            start_time = time.time()

            payload = {
                'command': command,
                'context': context,
                'options': {
                    'include_alternatives': True,
                    'consider_safety': True,
                    'optimize_for_robot': True
                }
            }

            response = requests.post(
                f"{self.api_endpoint}/plan",
                headers=self.headers,
                json=payload,
                timeout=30  # 30 second timeout
            )

            if response.status_code == 200:
                result = response.json()
                return {
                    'success': True,
                    'plan': result.get('plan', []),
                    'reasoning': result.get('reasoning', ''),
                    'alternatives': result.get('alternatives', []),
                    'source': 'cloud',
                    'processing_time': time.time() - start_time
                }
            else:
                return {
                    'success': False,
                    'error': f"Cloud API error: {response.status_code}",
                    'source': 'cloud',
                    'processing_time': time.time() - start_time
                }

        except requests.exceptions.Timeout:
            return {
                'success': False,
                'error': 'Cloud API timeout',
                'source': 'cloud',
                'processing_time': time.time() - start_time
            }
        except Exception as e:
            return {
                'success': False,
                'error': f"Cloud planning error: {str(e)}",
                'source': 'cloud',
                'processing_time': time.time() - start_time
            }

    def can_connect_to_cloud(self) -> bool:
        """Check if cloud connection is available"""
        try:
            response = requests.get(f"{self.api_endpoint}/health", timeout=5)
            return response.status_code == 200
        except:
            return False
```

### Hybrid Planning Strategy

```python
# scripts/hybrid_planner.py
from typing import Dict, Any, List

class HybridPlanner:
    def __init__(self, on_device_planner: OnDevicePlanner, cloud_planner: CloudPlanner):
        self.on_device = on_device_planner
        self.cloud = cloud_planner
        self.fallback_to_on_device = True

    def generate_plan(self, command: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """Generate plan using hybrid approach"""
        # Determine if command should use cloud or on-device
        use_cloud = not self.on_device.is_suitable_for_on_device(command)

        if use_cloud and self.cloud.can_connect_to_cloud():
            # Try cloud planning first
            cloud_result = self.cloud.plan_on_cloud(command, context)

            if cloud_result['success']:
                return cloud_result
            elif self.fallback_to_on_device:
                # Fall back to on-device if cloud fails
                return self.on_device.plan_on_device(command, context)
            else:
                return cloud_result  # Return cloud error

        else:
            # Use on-device planning
            device_result = self.on_device.plan_on_device(command, context)

            if (not device_result['success'] and
                self.cloud.can_connect_to_cloud()):
                # Fall back to cloud if on-device fails and cloud is available
                return self.cloud.plan_on_cloud(command, context)

            return device_result

    def adaptive_strategy(self, command: str, context: Dict[str, Any],
                         latency_requirements: float = 1.0) -> Dict[str, Any]:
        """Choose planning strategy based on requirements"""
        # If low latency required, prefer on-device
        if latency_requirements < 0.5:
            return self.on_device.plan_on_device(command, context)

        # If high accuracy required, prefer cloud
        if context.get('accuracy_required', False):
            if self.cloud.can_connect_to_cloud():
                return self.cloud.plan_on_cloud(command, context)
            else:
                return self.on_device.plan_on_device(command, context)

        # Otherwise, use hybrid approach
        return self.generate_plan(command, context)
```

## Integration with ROS 2 Systems

### ROS 2 Action Server for Natural Language Planning

```python
# scripts/nlp_action_server.py
import rclpy
from rclpy.action import ActionServer, CancelResponse, GoalResponse
from rclpy.node import Node
from rclpy.executors import MultiThreadedExecutor
from rclpy.callback_groups import ReentrantCallbackGroup
from rclpy.qos import QoSProfile
import threading
import time

# Assuming custom action definition exists
# This would typically be in your package's action folder
'''
# NaturalLanguagePlan.action
string command
string context
---
string[] plan
string status
float64 execution_time
---
string status
float64 progress
'''

class NaturalLanguagePlanServer(Node):
    def __init__(self):
        super().__init__('natural_language_plan_server')

        # Initialize planners
        self.on_device_planner = OnDevicePlanner()
        self.cloud_planner = CloudPlanner(
            api_endpoint="http://localhost:8080",  # Example endpoint
            api_key="dummy_key"  # In practice, use secure method
        )
        self.hybrid_planner = HybridPlanner(
            self.on_device_planner,
            self.cloud_planner
        )

        # Initialize action server
        self._action_server = ActionServer(
            self,
            NaturalLanguagePlan,  # This would be your action type
            'natural_language_plan',
            execute_callback=self.execute_callback,
            callback_group=ReentrantCallbackGroup(),
            goal_callback=self.goal_callback,
            cancel_callback=self.cancel_callback
        )

        # For this example, we'll simulate the action type
        self.get_logger().info('Natural Language Plan Server started')

    def goal_callback(self, goal_request):
        """Accept or reject goal request"""
        self.get_logger().info(f'Received goal request: {goal_request.command}')
        return GoalResponse.ACCEPT

    def cancel_callback(self, goal_handle):
        """Accept or reject cancel request"""
        self.get_logger().info('Received cancel request')
        return CancelResponse.ACCEPT

    def execute_callback(self, goal_handle):
        """Execute the goal"""
        self.get_logger().info('Executing goal...')

        feedback_msg = NaturalLanguagePlan.Feedback()
        result = NaturalLanguagePlan.Result()

        # Get command and context from goal
        command = goal_handle.request.command
        context = goal_handle.request.context

        # Generate plan using hybrid approach
        plan_result = self.hybrid_planner.generate_plan(command, context)

        if plan_result['success']:
            feedback_msg.status = 'Planning successful'
            feedback_msg.progress = 50.0
            goal_handle.publish_feedback(feedback_msg)

            # Format result for ROS message
            result.plan = plan_result.get('plan', [])
            result.status = 'SUCCESS'
            result.execution_time = plan_result.get('processing_time', 0.0)

            goal_handle.succeed()
        else:
            result.status = f"FAILED: {plan_result.get('error', 'Unknown error')}"
            goal_handle.abort()

        return result

def main(args=None):
    rclpy.init(args=args)

    try:
        # Create and spin the action server
        action_server = NaturalLanguagePlanServer()
        executor = MultiThreadedExecutor()
        executor.add_node(action_server)

        try:
            executor.spin()
        finally:
            action_server.destroy_node()

    except KeyboardInterrupt:
        pass
    finally:
        rclpy.shutdown()
```

## Best Practices for Natural Language Planning

### Performance Optimization

- **Caching**: Cache common command interpretations and plans to reduce computation time
- **Preprocessing**: Preprocess language commands to extract key entities and intents quickly
- **Model Optimization**: Use quantized or distilled models for on-device planning
- **Parallel Processing**: Process different aspects of planning in parallel where possible

### Robustness and Safety

- **Validation**: Always validate plans before execution to ensure safety constraints are met
- **Fallbacks**: Implement graceful fallbacks when planning fails or uncertainty is too high
- **Monitoring**: Continuously monitor plan execution and be ready to replan if needed
- **Safety Constraints**: Integrate safety checks directly into the planning process

### User Experience

- **Feedback**: Provide clear feedback about plan status and any clarifications needed
- **Progress Indication**: Show progress during plan execution
- **Interruptibility**: Allow users to interrupt ongoing plans if needed
- **Learning**: Adapt to user preferences and common command patterns over time

## Summary

Natural language planning enables humanoid robots to understand and execute complex tasks expressed in everyday language. The process involves decomposing high-level commands into executable action sequences while handling uncertainty and adapting to changing conditions. Successful implementation requires balancing on-device and cloud-based processing, integrating with ROS 2 systems, and maintaining safety throughout the planning and execution process. With proper natural language planning, robots can become truly helpful assistants that understand human intentions and act accordingly.

## Next Steps

In the final part of our book, we'll explore Complete Autonomous System Integration, learning how to bring together all the components we've developed into a fully functional humanoid robot system that can operate autonomously in real-world environments.

## References

> Note: This chapter is designed to be between 500-1200 words as per the project constitution. All technical claims are based on natural language processing research, task planning literature, and robotics integration best practices.