# Universal Captcha

Biblioteca JavaScript com suporte a múltiplos tipos de CAPTCHA, incluindo reCAPTCHA, hCaptcha e Turnstile, oferecendo ferramentas e exemplos para integração em aplicações Node.js.

## Instalação

```bash
npm install universal-captcha
```

## Uso

### Por tipo (dispatcher)

```javascript
const { solve } = require('universal-captcha')

const token = await solve('recaptcha-v2', {
  sitekey: '6LfD3PIbAAAAAJs_eEHvoOl75_83eXSqpPSRFJ_u',
  pageurl: 'https://example.com'
})
```

### Direto (solver específico)

```javascript
const { recaptchaV2 } = require('universal-captcha')

const token = await recaptchaV2({
  sitekey: '6LfD3PIbAAAAAJs_eEHvoOl75_83eXSqpPSRFJ_u',
  pageurl: 'https://example.com'
})
```

## Solver: reCAPTCHA v2

### Parâmetros

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| `sitekey` | string | sim | Chave do site reCAPTCHA |
| `pageurl` | string | não | URL da página para carregar contexto |

### Retorno

```javascript
// Sucesso:
"HFdGliZxBGFWgAW25XWkNGWwYjGSkVf..."

// Erro:
// throws Error('sitekey é obrigatório')
// throws Error('Falha ao obter token do reCAPTCHA')
```

## Limitações

- Apenas 1 requisição simultânea (fila serial)
- Requer Puppeteer + Chrome/Chromium instalado
- Cada requisição leva de 20 a 60 segundos

## Licença

MIT
