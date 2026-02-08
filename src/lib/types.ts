export interface SessionEvent {
  type: 'click' | 'navigation' | 'input' | 'note' | 'screenshot' | 'error'
  timestamp: number
  data: {
    selector?: string
    url?: string
    value?: string
    description?: string
    coordinates?: { x: number; y: number }
  }
}

export interface Tester {
  address: string
  name: string
  registeredAt: number
}

export interface Agent {
  address: string
  name: string
  registeredAt: number
}

export interface PublishPayment {
  amount: string
  asset: string
  network: string
  txDigest: string
}

interface TaskBase {
  id: string
  agentAddress: string
  title: string
  description: string
  url: string
  requirements: string
  rewardAmount: string
  publishPayment: PublishPayment
  createdAt: number
}

export interface OpenTask extends TaskBase {
  status: 'open'
}

export interface AssignedTask extends TaskBase {
  status: 'assigned'
  testerAddress: string
  assignedAt: number
}

export interface SubmittedTask extends TaskBase {
  status: 'submitted'
  testerAddress: string
  assignedAt: number
  sessionId: string
  submittedAt: number
}

export interface CompletedTask extends TaskBase {
  status: 'completed'
  testerAddress: string
  assignedAt: number
  sessionId: string
  submittedAt: number
  completedAt: number
  rewardTxDigest: string
}

export interface RejectedTask extends TaskBase {
  status: 'rejected'
  testerAddress: string
  assignedAt: number
  sessionId: string
  submittedAt: number
  rejectedAt: number
  rejectionReason: string
}

export type Task = OpenTask | AssignedTask | SubmittedTask | CompletedTask | RejectedTask

export interface ActiveSession {
  id: string
  taskId: string
  testerAddress: string
  status: 'active'
  events: SessionEvent[]
  startedAt: number
}

export interface SubmittedSession {
  id: string
  taskId: string
  testerAddress: string
  status: 'submitted'
  events: SessionEvent[]
  startedAt: number
  submittedAt: number
  report: string
}

export type Session = ActiveSession | SubmittedSession
