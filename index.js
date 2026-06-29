const recaptchaV2 = require('./lib/solvers/recaptcha-v2')

const solvers = {
  'recaptcha-v2': recaptchaV2,
}

async function solve(type, options) {
  const solver = solvers[type]
  if (!solver) throw new Error('Tipo de captcha não suportado: ' + type)
  return solver.solve(options)
}

module.exports = { solve, recaptchaV2: recaptchaV2.solve }
