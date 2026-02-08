import axios from 'axios'
import type { Task, Tester, Agent, Session } from './types'

const api = axios.create({
  baseURL: 'http://localhost:4022',
  headers: { 'Content-Type': 'application/json' },
})

export async function healthCheck() {
  const { data } = await api.get<{ status: string; network: string; facilitatorUrl: string }>('/health')
  return data
}

export async function registerTester(body: { address: string; name: string }) {
  const { data } = await api.post<Tester>('/testers', body)
  return data
}

export async function getTester(address: string) {
  const { data } = await api.get<Tester>(`/testers/${address}`)
  return data
}

export async function registerAgent(body: { address: string; name: string }) {
  const { data } = await api.post<Agent>('/agents', body)
  return data
}

export async function getAgent(address: string) {
  const { data } = await api.get<Agent>(`/agents/${address}`)
  return data
}

export async function getTasks(status?: string) {
  const params = status ? { status } : undefined
  const { data } = await api.get<Task[]>('/tasks', { params })
  return data
}

export async function getTask(id: string) {
  const { data } = await api.get<Task>(`/tasks/${id}`)
  return data
}

export async function publishTask(body: {
  title: string
  description: string
  url: string
  requirements: string
  rewardAmount: string
}) {
  const { data } = await api.post<Task>('/tasks', body)
  return data
}

export async function assignTask(taskId: string, testerAddress: string) {
  const { data } = await api.post<Task>(`/tasks/${taskId}/assign`, { testerAddress })
  return data
}

export async function abandonTask(taskId: string, testerAddress: string) {
  const { data } = await api.post<Task>(`/tasks/${taskId}/abandon`, { testerAddress })
  return data
}

export async function createSession(taskId: string, testerAddress: string) {
  const { data } = await api.post<Session>(`/tasks/${taskId}/sessions`, { testerAddress })
  return data
}

export async function getSession(sessionId: string) {
  const { data } = await api.get<Session>(`/sessions/${sessionId}`)
  return data
}

export async function completeTask(taskId: string, agentAddress: string, rewardTxDigest: string) {
  const { data } = await api.post<Task>(`/tasks/${taskId}/complete`, { agentAddress, rewardTxDigest })
  return data
}

export async function rejectTask(taskId: string, agentAddress: string, reason: string) {
  const { data } = await api.post<Task>(`/tasks/${taskId}/reject`, { agentAddress, reason })
  return data
}
