import { parentPort, workerData } from 'node:worker_threads'
import { pack } from './layla.mjs'
parentPort.postMessage(pack(Buffer.from(workerData.b), workerData.size))
