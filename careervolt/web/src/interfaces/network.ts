export interface AlgoViteClientConfig {
  server: string
  port: string | number
  token: string
  network: string
}

export interface AlgoViteKMDConfig extends AlgoViteClientConfig {
  wallet: string
  password: string
}
