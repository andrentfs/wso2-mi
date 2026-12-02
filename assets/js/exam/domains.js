// Domínios oficiais da prova WSO2 Certified MI Developer – V4 (MI 4.6) e pesos aproximados.
export const DOMAINS = [
  { id: 'core', weight: 32, pt: 'Conceitos centrais', en: 'Core concepts' },
  { id: 'triggering', weight: 6, pt: 'Disparando mensagens', en: 'Triggering messages' },
  { id: 'mediating', weight: 20, pt: 'Mediação de mensagens', en: 'Mediating messages' },
  { id: 'data', weight: 7, pt: 'Integração de dados', en: 'Data integration' },
  { id: 'extension', weight: 20, pt: 'Pontos de extensão', en: 'Extension points' },
  { id: 'observability', weight: 4, pt: 'Observabilidade', en: 'Observability' },
  { id: 'monitoring', weight: 3, pt: 'Monitoramento e troubleshooting', en: 'Monitoring and troubleshooting' },
  { id: 'deployment', weight: 3, pt: 'Deploy de aplicações', en: 'Application deployment' },
  { id: 'security', weight: 2, pt: 'Boas práticas e segurança', en: 'Best practices and security' },
  { id: 'testing', weight: 3, pt: 'Testes unitários', en: 'Unit testing' },
];
export const domainOf = (id) => DOMAINS.find((d) => d.id === id);
