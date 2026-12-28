window.PLATFORM_DATA = {
  meta: {
    examDate: "2027-04-25",
    registrationStart: "2027-01-11",
    registrationEnd: "2027-02-01",
    totalQuestions: 80,
    minScore: 40,
    totalHours: 128,
    totalWeeks: 16,
    essayMaxScore: 20,
    essayMaxLines: 15
  },

  milestones: [
    { date: "2027-01-04", title: "Início sugerido — Semana 1 (Fase 1)", desc: "4 sessões de 2h por semana. Se começar em 28/12/2026, use como semana bônus de aquecimento.", exam: false },
    { date: "2027-01-11", title: "Início das inscrições", desc: "Realizar inscrição na banca organizadora e conferir cidade de prova (Palmas, Araguaína ou Gurupi).", exam: false },
    { date: "2027-02-01", title: "Fim das inscrições", desc: "Prazo final para inscrição e conferência de documentação/pagamento.", exam: false },
    { date: "2027-04-18", title: "1ª data de provas do concurso PC TO", desc: "Confirmar no edital/comprovante de inscrição qual cargo realiza prova nesta data.", exam: true },
    { date: "2027-04-25", title: "Referência — Prova Oficial Investigador", desc: "80 questões objetivas + discursiva de até 15 linhas (20 pontos).", exam: true }
  ],

  phases: [
    { id: 1, title: "Fase 1 — Base 80/20", period: "Semanas 1 a 4 (04/01–31/01)", desc: "Construir alicerce em Informática, Português, Penal, Proc. Penal, RLM e Constitucional." },
    { id: 2, title: "Fase 2 — Núcleo & Leis", period: "Semanas 5 a 8 (01/02–28/02)", desc: "Avançar em Administrativo, Legislação Especial, Estatuto PC-TO, Medicina Legal e DH." },
    { id: 3, title: "Fase 3 — Consolidação", period: "Semanas 9 a 12 (01/03–28/03)", desc: "Aprofundar tópicos de maior peso, questões Cebraspe e completar conhecimentos regionais." },
    { id: 4, title: "Fase 4 — Reta Final", period: "Semanas 13 a 16 (29/03–25/04)", desc: "Simulados cronometrados, discursiva de 15 linhas e ataque direto ao caderno de erros." }
  ],

  subjects: [
    {
      id: "info",
      name: "Informática",
      short: "Informática",
      questions: 17,
      hours: 24,
      sessions: 12,
      color: "#1d4ed8",
      priority: "P1 — Máxima",
      strategy: "Disciplina de maior retorno da prova (17 questões / 21,25%). Priorize resolução massiva de questões Cebraspe e prática mental de fórmulas, protocolos e segurança.",
      trap: "Troca sutil de conceitos: phishing vs. pharming, backup incremental vs. diferencial, TCP vs. UDP e referências relativas ($) em planilhas.",
      mnemonic: "Backup Diferencial = copia desde o último FULL (cresce sempre). Incremental = copia desde o último backup qualquer (pequeno, porém exige cadeia na restauração).",
      topics: [
        {
          id: "info-so",
          title: "Sistemas Operacionais (Windows e Linux)",
          level: "Essencial",
          body: "<ul><li>Estrutura de diretórios no Linux (<code>/etc</code> config, <code>/var</code> logs, <code>/home</code> usuários, <code>/bin</code> executáveis).</li><li>Permissões Linux: <code>r=4, w=2, x=1</code> e uso de <code>chmod</code>.</li><li>Atalhos Windows: <code>Win+E</code> (Explorador), <code>Win+D</code> (Área de trabalho), <code>Win+L</code> (Bloquear), <code>Ctrl+Shift+Esc</code> (Gerenciador).</li></ul>",
          trap: "Comandos parecidos no Linux: <code>mv</code> move/renomeia, <code>cp</code> copia, <code>rm -rf</code> apaga recursivo sem lixeira.",
          gran: "Resolva 40 questões Cebraspe de Linux + Explorer."
        },
        {
          id: "info-redes",
          title: "Redes, Internet e Protocolos",
          level: "Essencial",
          body: "<ul><li>Camadas e portas comuns: HTTP (80), HTTPS (443), DNS (53), SMTP (25/587), IMAP (143/993), POP3 (110/995), SSH (22), FTP (20/21).</li><li><strong>TCP</strong> orientado à conexão/confiável vs. <strong>UDP</strong> rápido sem garantia de entrega.</li><li>Diferença entre Intranet (acesso restrito), Extranet (parceiros externos) e VPN (túnel criptografado).</li></ul>",
          trap: "SMTP envia e-mail; POP3 baixa (e geralmente apaga do servidor); IMAP sincroniza em múltiplos dispositivos.",
          gran: "Monte tabela de portas e revise na véspera."
        },
        {
          id: "info-seg",
          title: "Segurança da Informação e Backup",
          level: "Essencial",
          body: "<ul><li>Pilares CIDAL: Confidencialidade, Integridade, Disponibilidade, Autenticidade e Legalidade/Não repúdio.</li><li>Malwares: Ransomware (sequestro/criptografia), Spyware (espionagem/keylogger), Worm (se propaga pela rede sozinho), Trojan (parece legítimo).</li><li>Criptografia simétrica (1 chave, rápida) vs. assimétrica (par pública/privada).</li></ul>",
          trap: "Assinatura digital garante integridade, autenticidade e não repúdio — não garante confidencialidade por si só.",
          gran: "Compare firewall (filtra tráfego), IDS (detecta) e IPS (bloqueia)."
        },
        {
          id: "info-office",
          title: "Planilhas e Editores (Excel / Calc)",
          level: "Alta",
          body: "<ul><li>Fórmulas obrigatórias: <code>=SE()</code>, <code>=PROCV()</code>, <code>=SOMA()</code>, <code>=SOMASE()</code>, <code>=CONT.SE()</code>, <code>=MÉDIA()</code>.</li><li>Referência absoluta (<code>$A$1</code>) trava linha e coluna ao arrastar a fórmula.</li><li>Atenção à sintaxe de intervalos: <code>A1:A5</code> (de A1 até A5) vs. <code>A1;A5</code> (apenas A1 e A5).</li></ul>",
          trap: "No Calc do LibreOffice, <code>;</code> separa argumentos; cuidado com erro de referência circular e <code>#VALOR!</code> vs. <code>#N/D</code>.",
          gran: "Pratique 25 questões rastreando fórmulas no papel."
        }
      ]
    },
    {
      id: "port",
      name: "Língua Portuguesa",
      short: "Português",
      questions: 10,
      hours: 16,
      sessions: 8,
      color: "#0f766e",
      priority: "P1 — Máxima",
      strategy: "No estilo Cebraspe, interpretação, reescrita e pontuação concentram a maior parte dos pontos — e ainda elevam sua nota na discursiva de 15 linhas.",
      trap: "Substituições que preservam sentido mas quebram correção gramatical (ou vice-versa). Leia sempre o comando: pede sentido, correção ou ambos?",
      mnemonic: "Coesão referencial: anafórico retoma o que JÁ foi dito; catafórico aponta para o que AINDA será dito.",
      topics: [
        {
          id: "port-interp",
          title: "Interpretação, Inferência e Tipologia",
          level: "Essencial",
          body: "<ul><li>Diferencie fato explícito (compreensão) de dedução válida (interpretação).</li><li>Extrapolação e redução são erros clássicos em alternativas erradas.</li><li>Tipologias: narrativo, descritivo, dissertativo-argumentativo, expositivo e injuntivo.</li></ul>",
          trap: "Palavras absolutizantes (sempre, exclusivamente, nunca) costumam extrapolar o texto.",
          gran: "Treine lendo o comando antes do parágrafo-chave."
        },
        {
          id: "port-pont",
          title: "Pontuação e Reescrita",
          level: "Essencial",
          body: "<ul><li>Nunca separe sujeito do verbo nem verbo do complemento com apenas uma vírgula.</li><li>Oração adjetiva <strong>explicativa</strong> (com vírgulas) generaliza; <strong>restritiva</strong> (sem vírgulas) limita sentido.</li><li>Troca de ponto-e-vírgula/travessão/parênteses em apostos e intercalações.</li></ul>",
          trap: "Retirar vírgulas de oração explicativa mantém a correção gramatical, mas ALTERA o sentido.",
          gran: "Questões de reescrita são ouro para treinar a discursiva."
        },
        {
          id: "port-crase",
          title: "Crase, Regência e Concordância",
          level: "Alta",
          body: "<ul><li>Crase = preposição <code>a</code> + artigo <code>a</code>. Proibida antes de verbo, palavra masculina, pronomes indefinidos e no singular antes de plural.</li><li>Regência de <em>assistir</em> (ver = VTI), <em>visar</em> (objetivar = VTI), <em>implicar</em> (acarretar = VTD), <em>preferir</em> (algo A outro).</li><li>Verbo <em>haver</em> (existir) e <em>fazer</em> (tempo decorrido) são impessoais e ficam no singular.</li></ul>",
          trap: "Concordância com 'partícula apassivadora SE' (VTD + se): o verbo concorda com o sujeito paciente.",
          gran: "Faça 5 questões diárias de crase e regência na Fase 1."
        }
      ]
    },
    {
      id: "penal",
      name: "Direito Penal",
      short: "Dir. Penal",
      questions: 8,
      hours: 14,
      sessions: 7,
      color: "#b91c1c",
      priority: "P1 — Alta",
      strategy: "Domine Teoria do Crime (tipicidade, ilicitude, culpabilidade) e os tipos penais mais cobrados em carreira policial.",
      trap: "Confundir culpa consciente com dolo eventual, ou furto qualificado mediante fraude com estelionato.",
      mnemonic: "Excludentes de Ilicitude (Art. 23 CP): LEI + E — Legítima defesa, Estado de necessidade, Estrito cumprimento do dever legal e Exercício regular de direito.",
      topics: [
        {
          id: "penal-teoria",
          title: "Aplicação da Lei Penal e Teoria do Crime",
          level: "Essencial",
          body: "<ul><li>Tempo do crime: Teoria da <strong>Atividade</strong> (momento da ação/omissão). Lugar do crime: <strong>Ubiquidade</strong> (ação ou resultado) — mnemônico <strong>LUTA</strong>.</li><li>Anterioridade, legalidade, retroatividade benéfica (lei penal mais benéfica retroage).</li><li>Conceito tripartido: fato típico + ilícito + culpável.</li></ul>",
          trap: "Lei excepcional ou temporária aplica-se aos fatos praticados durante sua vigência (ultratividade gravosa).",
          gran: "Decore o mnemônico LUTA e as excludentes de ilicitude."
        },
        {
          id: "penal-pessoa",
          title: "Crimes contra a Pessoa e Patrimônio",
          level: "Alta",
          body: "<ul><li>Homicídio (Art. 121): diferenciar privilegiado de qualificado e dolo/culpa.</li><li>Furto (Art. 155) vs. Roubo (Art. 157 — violência ou grave ameaça) vs. Extorsão (Art. 158 — exige colaboração da vítima).</li><li>Apropriação indébita (posse lícita prévia) vs. Estelionato (fraude para entrega).</li></ul>",
          trap: "Roubo próprio (violência antes/durante) vs. impróprio (violência logo após subtração para assegurar posse/impunidade).",
          gran: "Resolva questões comparando furto, roubo, extorsão e estelionato."
        },
        {
          id: "penal-adm",
          title: "Crimes contra a Administração Pública",
          level: "Alta",
          body: "<ul><li>Peculato (apropriação/desvio/furto por funcionário), Concussão (exigir vantagem), Corrupção passiva (solicitar, receber ou aceitar promessa).</li><li>Prevaricação (retardar/omitir ato por interesse ou sentimento pessoal) vs. Corrupção passiva privilegiada (cedendo a pedido/influência de outrem).</li></ul>",
          trap: "Exigir = Concussão. Solicitar/Receber = Corrupção Passiva. Oferecer/Prometer = Corrupção Ativa.",
          gran: "Monte quadro com verbo nuclear de cada crime."
        }
      ]
    },
    {
      id: "proc",
      name: "Direito Processual Penal",
      short: "Proc. Penal",
      questions: 8,
      hours: 14,
      sessions: 7,
      color: "#6d28d9",
      priority: "P1 — Alta",
      strategy: "Disciplina central da rotina do Oficial Investigador: Inquérito Policial, prisões e provas (com atenção à cadeia de custódia).",
      trap: "Inverter prazos de conclusão do IP (comum vs. federal vs. Lei de Drogas) ou características do inquérito.",
      mnemonic: "Características do IP: Escrito, Inquisitivo, Sigiloso, Dispensável, Indisponível, Discricionário e Oficioso.",
      topics: [
        {
          id: "proc-ip",
          title: "Inquérito Policial (CPP)",
          level: "Essencial",
          body: "<ul><li>Procedimento administrativo investigatório presidido pelo Delegado.</li><li>Prazos regra (CPP): réu preso <strong>10 dias</strong>; réu solto <strong>30 dias</strong> (prorrogáveis).</li><li>A autoridade policial <strong>não pode</strong> mandar arquivar autos de inquérito.</li></ul>",
          trap: "Contraditório e ampla defesa plenos não se aplicam ao IP (inquisitivo), mas há acesso do defensor aos elementos já documentados (Súmula Vinculante 14).",
          gran: "Prioridade máxima: compare CPP, Justiça Federal (15+15) e Drogas (30/90)."
        },
        {
          id: "proc-prisoes",
          title: "Prisões em Flagrante, Preventiva e Temporária",
          level: "Essencial",
          body: "<ul><li>Espécies de flagrante: próprio (está cometendo / acaba de cometer), impróprio (perseguição logo após) e presumido (encontrado logo depois com instrumentos/objetos).</li><li>Preventiva: sem prazo fixo legal, exige revisão periódica (risco à ordem pública, instrução ou aplicação da lei).</li><li>Temporária: cabível apenas durante o inquérito para crimes previstos em lei específica.</li></ul>",
          trap: "Flagrante preparado/provocado (delito de ensaio) é ilegal — Súmula 145 do STF. Flagrante esperado é válido.",
          gran: "Diferencie flagrante preparado, esperado, forjado e diferido."
        },
        {
          id: "proc-provas",
          title: "Provas e Cadeia de Custódia",
          level: "Alta",
          body: "<ul><li>Cadeia de custódia: registro cronológico do vestígio (reconhecimento, isolamento, fixação, coleta, acondicionamento, transporte, recebimento, processamento, armazenamento e descarte).</li><li>Provas ilícitas (violam direito material) e derivadas (teoria dos frutos da árvore envenenada), salvo fonte independente ou descoberta inevitável.</li></ul>",
          trap: "Confissão não supre falta de exame de corpo de delito nos crimes que deixam vestígios.",
          gran: "Excelente tema também para discursiva policial de 15 linhas."
        }
      ]
    },
    {
      id: "rlm",
      name: "Raciocínio Lógico",
      short: "RLM",
      questions: 6,
      hours: 10,
      sessions: 5,
      color: "#0369a1",
      priority: "P2 — Média-Alta",
      strategy: "Não tente estudar matemática inteira em 10h. Foque 80% em lógica proposicional (negações, equivalências e tabela-verdade).",
      trap: "Confundir negação de <code>P → Q</code> com equivalência de <code>P → Q</code>.",
      mnemonic: "Negação da condicional: MANÉ (MAntém a 1ª E NEga a 2ª). Equivalência: contrapositiva (~Q → ~P) ou NEYMAR (~P ou Q).",
      topics: [
        {
          id: "rlm-prop",
          title: "Conectivos e Tabela-Verdade",
          level: "Essencial",
          body: "<ul><li><code>E (∧)</code>: só é V se ambas forem V.</li><li><code>OU (∨)</code>: só é F se ambas forem F.</li><li><code>SE...ENTÃO (→)</code>: só é F no caso <strong>V → F</strong> (Vera Fischer).</li><li><code>SE E SOMENTE SE (↔)</code>: V quando valores forem iguais.</li></ul>",
          trap: "No <code>OU EXCLUSIVO (⊻)</code>, V com V dá F.",
          gran: "Refaça a tabela dos 5 conectivos em menos de 1 minuto."
        },
        {
          id: "rlm-neg",
          title: "Negações e Equivalências (De Morgan)",
          level: "Essencial",
          body: "<ul><li>Negação de <code>P ∧ Q</code> = <code>~P ∨ ~Q</code>. Negação de <code>P ∨ Q</code> = <code>~P ∧ ~Q</code>.</li><li>Negação de <code>Todo A é B</code> = <code>Algum A não é B</code> (nunca 'Nenhum').</li><li>Negação de <code>Nenhum A é B</code> = <code>Algum A é B</code>.</li></ul>",
          trap: "Para negar 'Algum', use 'Nenhum' (ou 'Todo não').",
          gran: "Acerto quase garantido se dominar MANÉ + NEYMAR + De Morgan."
        },
        {
          id: "rlm-comb",
          title: "Probabilidade e Combinatória Básica",
          level: "Média",
          body: "<ul><li>Probabilidade = casos favoráveis / casos possíveis.</li><li>Arranjo: ordem importa (senhas, pódio). Combinação: ordem não importa (equipes, duplas).</li></ul>",
          trap: "Atenção à expressão 'pelo menos um': calcule <code>1 − P(nenhum)</code>.",
          gran: "Estude somente após dominar 100% de proposições."
        }
      ]
    },
    {
      id: "const",
      name: "Direito Constitucional",
      short: "Constitucional",
      questions: 6,
      hours: 10,
      sessions: 5,
      color: "#b45309",
      priority: "P2 — Média-Alta",
      strategy: "Leitura seca da Constituição: Art. 5º (direitos individuais e remédios) e Art. 144 (Segurança Pública) concentram quase toda a prova.",
      trap: "Inverter hipóteses de violação de domicílio (flagrante/desastre/socorro = dia ou noite; ordem judicial = somente durante o dia).",
      mnemonic: "Inafiançáveis e Imprescritíveis: RAÇÃO — Racismo e Ação de grupos armados. Inafiançáveis e Insuscetíveis de graça/anistia: 3TH — Tortura, Tráfico, Terrorismo e Hediondos.",
      topics: [
        {
          id: "const-art5",
          title: "Direitos Individuais e Remédios (Art. 5º)",
          level: "Essencial",
          body: "<ul><li>Habeas Corpus (liberdade de locomoção), Mandado de Segurança (direito líquido e certo), Habeas Data (informação pessoal), Mandado de Injunção (falta de norma regulamentadora), Ação Popular (cidadão).</li><li>Sigilo de comunicações telefônicas: ordem judicial apenas para investigação criminal ou instrução processual penal.</li><li>Extradição: brasileiro nato nunca; naturalizado apenas por crime comum antes da naturalização ou tráfico ilícito a qualquer tempo.</li></ul>",
          trap: "Direito de reunião exige aviso prévio à autoridade, não autorização.",
          gran: "Leia o Art. 5º inteiro marcando palavras-chave."
        },
        {
          id: "const-art144",
          title: "Segurança Pública (Art. 144 CF/88)",
          level: "Essencial",
          body: "<ul><li>Polícias Civis: polícia judiciária e apuração de infrações penais (exceto militares), subordinadas aos Governadores e dirigidas por Delegados de carreira.</li><li>Órgãos listados no Art. 144 incluem PF, PRF, PFF, PC, PM, Corpos de Bombeiros Militares e Polícias Penais (EC 104/2019).</li></ul>",
          trap: "Apuração de infrações penais militares não cabe à Polícia Civil.",
          gran: "Art. 144 cai repetidamente em concursos de Polícia Civil."
        }
      ]
    },
    {
      id: "adm",
      name: "Direito Administrativo",
      short: "Administrativo",
      questions: 6,
      hours: 10,
      sessions: 5,
      color: "#15803d",
      priority: "P2 — Média-Alta",
      strategy: "Foco direto em Princípios, Poderes, Atos Administrativos, Responsabilidade Civil do Estado e Improbidade.",
      trap: "Trocar anulação (ilegalidade, efeito ex tunc) por revogação (mérito/conveniência, efeito ex nunc).",
      mnemonic: "Atributos do Ato: PATI — Presunção de legitimidade, Autoexecutoriedade, Tipicidade e Imperatividade. Elementos: COFIFOMOB.",
      topics: [
        {
          id: "adm-princ",
          title: "Princípios (LIMPE) e Poderes",
          level: "Essencial",
          body: "<ul><li>Expressos no Art. 37: Legalidade, Impessoalidade, Moralidade, Publicidade e Eficiência.</li><li>Poder de Polícia: atributos DAC (Discricionariedade, Autoexecutoriedade e Coercibilidade — nem sempre presentes em todo ato).</li><li>Poder Disciplinar (pune servidores e particulares com vínculo específico) vs. Hierárquico (organiza/delega/avoca).</li></ul>",
          trap: "Poder de polícia não se confunde com polícia judiciária (investigação de crimes).",
          gran: "Distinga abuso por excesso de poder vs. desvio de finalidade."
        },
        {
          id: "adm-atos",
          title: "Atos Administrativos e Responsabilidade",
          level: "Alta",
          body: "<ul><li>Anulação (Administração ou Judiciário, ato ilegal); Revogação (somente Administração, ato válido por conveniência/oportunidade).</li><li>Responsabilidade objetiva do Estado (teoria do risco administrativo) + ação regressiva contra agente somente por dolo ou culpa.</li></ul>",
          trap: "Competência, finalidade e forma são em regra vinculados; motivo e objeto permitem discricionariedade.",
          gran: "Leia as excludentes de nexo: culpa exclusiva da vítima, caso fortuito/força maior."
        }
      ]
    },
    {
      id: "leg",
      name: "Legislação Penal Especial",
      short: "Leg. Especial",
      questions: 6,
      hours: 10,
      sessions: 5,
      color: "#9333ea",
      priority: "P2 — Média-Alta",
      strategy: "Custo-benefício alto: leis curtas com cobrança muito literal em questões objetivas.",
      trap: "Aplicar pena de prisão ao usuário do Art. 28 da Lei de Drogas (não há pena privativa de liberdade) ou ignorar exigência de finalidade específica no Abuso de Autoridade.",
      mnemonic: "Abuso de Autoridade (Lei 13.869/2019): exige sempre dolo específico (prejudicar outrem, beneficiar a si/terceiro ou mero capricho/satisfação pessoal).",
      topics: [
        {
          id: "leg-drogas",
          title: "Lei de Drogas (11.343/2006) e Maria da Penha (11.340/2006)",
          level: "Essencial",
          body: "<ul><li>Lei de Drogas: distinção porte para consumo (Art. 28) vs. tráfico (Art. 33). IP: 30 dias (preso) e 90 dias (solto), duplicáveis.</li><li>Maria da Penha: violência física, psicológica, sexual, patrimonial e moral. Vedada aplicação de penas de cesta básica ou multa isolada.</li></ul>",
          trap: "Divergência de interpretação razoável de lei não configura crime de abuso de autoridade.",
          gran: "Revise medidas protetivas de urgência e prazos."
        },
        {
          id: "leg-outras",
          title: "Abuso (13.869), Tortura (9.455), Hediondos (8.072) e Desarmamento (10.826)",
          level: "Alta",
          body: "<ul><li>Tortura (9.455/1997): crime comum (regra), admite modalidade omissiva e é inafiançável e insuscetível de graça/anistia.</li><li>Hediondos (8.072/1990): rol taxativo legal; não confunda com equiparados (3T).</li><li>Desarmamento (10.826/2003): posse irregular (interior da residência/trabalho) vs. porte ilegal (fora).</li></ul>",
          trap: "No Estatuto do Desarmamento, arma de uso permitido vs. restrito muda radicalmente o tipo penal.",
          gran: "Foque na literalidade dos verbos e qualificadoras."
        }
      ]
    },
    {
      id: "est",
      name: "Estatuto PC-TO / Legislação Estadual",
      short: "Estatuto TO",
      questions: 4,
      hours: 6,
      sessions: 3,
      color: "#0f766e",
      priority: "P3 — Estratégica",
      strategy: "Pouca concorrência estuda bem o Estatuto estadual. Leia o texto atualizado indicado diretamente no edital PC TO (carreira, deveres, vedações e penalidades).",
      trap: "Presumir que prazos e penalidades estaduais são idênticos aos da Lei 8.112/1990 (federal).",
      mnemonic: "Ao ler o estatuto estadual, sublinhe apenas: competências do cargo, prazos, vedações, licenças e sanções disciplinares.",
      topics: [
        {
          id: "est-base",
          title: "Organização, Carreira e Deveres (Conferir lei vigente no edital)",
          level: "Essencial",
          body: "<ul><li>Mapeie atribuições do Oficial Investigador, hierarquia administrativa e subordinação institucional.</li><li>Compare deveres funcionais, transgressões leves/médias/graves e prescrição disciplinar no texto oficial indicado no edital.</li></ul>",
          trap: "Sempre confirme se houve alteração recente na Lei Orgânica ou Estatuto da PC-TO antes de memorizar prazos.",
          gran: "Imprima/abra o PDF oficial e marque todos os prazos numéricos."
        }
      ]
    },
    {
      id: "med",
      name: "Medicina Legal",
      short: "Med. Legal",
      questions: 4,
      hours: 6,
      sessions: 3,
      color: "#dc2626",
      priority: "P3 — Estratégica",
      strategy: "Concentre 80% das suas 6 horas em Traumatologia Forense e Tanatologia — são os assuntos historicamente mais cobrados para investigador.",
      trap: "Confundir instrumento (faca, projétil, pedra) com a natureza da lesão (incisa, perfurocontundente, contusa).",
      mnemonic: "Faca = cortante → ferida INCISA. Pedra/soco = contundente → CONTUSA. Projétil de arma de fogo = perfurocontundente.",
      topics: [
        {
          id: "med-trauma",
          title: "Traumatologia Forense",
          level: "Essencial",
          body: "<ul><li>Orifício de entrada de projétil de arma de fogo: em regra menor, bordas invertidas, com orlas de enxugo e escoriação.</li><li>Zona de tatuagem (pólvora incombusta incrustada na pele — tiro a curta distância) vs. esfumaçamento (removível ao lavar).</li><li>Equimose (mudança de cor — espectro equimótico de Legrand du Saulle) vs. hematoma (coleção sanguínea em relevo).</li></ul>",
          trap: "Câmara de mina de Hoffmann é típica de tiro encostado sobre região com osso subjacente (como crânio).",
          gran: "Memorize a diferença entre tiro encostado, curta distância e longa distância."
        },
        {
          id: "med-tanato",
          title: "Tanatologia (Fenômenos Cadavéricos)",
          level: "Alta",
          body: "<ul><li>Abióticos imediatos (sinais de probabilidade): parada cardiorrespiratória, imobilidade, perda de consciência.</li><li>Abióticos consecutivos (certeza): resfriamento (algor), livores (livor mortis), rigidez (rigor mortis) e desidratação.</li><li>Mancha verde abdominal marca o início da putrefação (em geral na fossa ilíaca direita).</li></ul>",
          trap: "Livores fixos não mudam de posição ao virar o cadáver — indicam tempo maior de morte.",
          gran: "Estude usando um quadro comparativo: fenômeno x tempo estimado."
        }
      ]
    },
    {
      id: "dh",
      name: "Direitos Humanos",
      short: "Dir. Humanos",
      questions: 3,
      hours: 4,
      sessions: 2,
      color: "#4f46e5",
      priority: "P4 — Complementar",
      strategy: "Renda máxima em apenas 4h focando em Declaração Universal (1948), Pacto de San José da Costa Rica e hierarquia dos tratados no STF.",
      trap: "Confundir status supralegal (tratados de DH aprovados pelo rito comum) com status de emenda constitucional (rito 3/5 em 2 turnos em ambas as Casas).",
      mnemonic: "Art. 5º §3º CF/88: 2 Casas • 2 Turnos • 3/5 = Equivalente a Emenda Constitucional.",
      topics: [
        {
          id: "dh-tratados",
          title: "DUDH, Pacto de San José e Hierarquia no Brasil",
          level: "Essencial",
          body: "<ul><li>Pacto de San José (Convenção Americana): prevê prisão civil apenas por inadimplemento de obrigação alimentar.</li><li>Comissão Interamericana (qualquer pessoa/ONG pode peticionar) vs. Corte Interamericana (apenas Estados e a própria Comissão).</li><li>Súmula Vinculante 25 do STF: ilícita prisão civil do depositário infiel.</li></ul>",
          trap: "Indivíduo não aciona diretamente a Corte Interamericana.",
          gran: "Leia resumo da DUDH + Art. 7º e 8º do Pacto."
        }
      ]
    },
    {
      id: "reg",
      name: "História e Geografia do Tocantins",
      short: "Tocantins",
      questions: 2,
      hours: 4,
      sessions: 2,
      color: "#64748b",
      priority: "P4 — Complementar",
      strategy: "Duas sessões diretas de leitura e revisão rápida garantem pontos valiosos sem drenar tempo das matérias principais.",
      trap: "Confundir data de criação do Estado (Constituição de 05/10/1988) com instalação oficial (01/01/1989) ou fundação de Palmas.",
      mnemonic: "Criação: 05/10/1988 (CF/88). Instalação: 01/01/1989. Capital provisória: Miracema do Tocantins. Capital definitiva: Palmas.",
      topics: [
        {
          id: "reg-to",
          title: "Criação do Estado, Biomas e Economia",
          level: "Essencial",
          body: "<ul><li>Desmembramento do norte de Goiás pela Constituição de 1988 (art. 13 do ADCT).</li><li>Bioma predominante: Cerrado (com faixa de transição amazônica ao norte/noroeste).</li><li>Bacia hidrográfica principal: Tocantins-Araguaia; economia puxada por agropecuária, serviços e logística (BR-153 / Ferrovia Norte-Sul).</li></ul>",
          trap: "A Ilha do Bananal é a maior ilha fluvial do mundo e fica no Rio Araguaia.",
          gran: "Revise os limites estaduais (GO, BA, PI, MA, PA e MT)."
        }
      ]
    }
  ],

  schedule: [
    { id: "s01", week: 1, date: "04/01–10/01", phase: 1, slot: "Seg", subjectId: "info", focus: "SO Windows/Linux + Navegadores" },
    { id: "s02", week: 1, date: "04/01–10/01", phase: 1, slot: "Qua", subjectId: "port", focus: "Interpretação de texto e coesão" },
    { id: "s03", week: 1, date: "04/01–10/01", phase: 1, slot: "Sex", subjectId: "penal", focus: "Princípios, aplicação e Teoria do Crime" },
    { id: "s04", week: 1, date: "04/01–10/01", phase: 1, slot: "Sáb", subjectId: "info", focus: "Questões: SO + Segurança básica" },
    { id: "s05", week: 2, date: "11/01–17/01", phase: 1, slot: "Seg", subjectId: "proc", focus: "Inquérito Policial (prazos e características)" },
    { id: "s06", week: 2, date: "11/01–17/01", phase: 1, slot: "Qua", subjectId: "const", focus: "Direitos Fundamentais (Art. 5º)" },
    { id: "s07", week: 2, date: "11/01–17/01", phase: 1, slot: "Sex", subjectId: "rlm", focus: "Proposições, conectivos e tabela-verdade" },
    { id: "s08", week: 2, date: "11/01–17/01", phase: 1, slot: "Sáb", subjectId: "port", focus: "Crase e regência verbal/nominal" },
    { id: "s09", week: 3, date: "18/01–24/01", phase: 1, slot: "Seg", subjectId: "info", focus: "Redes de computadores e protocolos" },
    { id: "s10", week: 3, date: "18/01–24/01", phase: 1, slot: "Qua", subjectId: "penal", focus: "Excludentes de ilicitude e culpabilidade" },
    { id: "s11", week: 3, date: "18/01–24/01", phase: 1, slot: "Sex", subjectId: "proc", focus: "Ação Penal e competência" },
    { id: "s12", week: 3, date: "18/01–24/01", phase: 1, slot: "Sáb", subjectId: "adm", focus: "Princípios (LIMPE) e Poderes" },
    { id: "s13", week: 4, date: "25/01–31/01", phase: 1, slot: "Seg", subjectId: "info", focus: "Segurança da Informação (malware/backup)" },
    { id: "s14", week: 4, date: "25/01–31/01", phase: 1, slot: "Qua", subjectId: "rlm", focus: "Equivalências e negações lógicas" },
    { id: "s15", week: 4, date: "25/01–31/01", phase: 1, slot: "Sex", subjectId: "const", focus: "Segurança Pública (Art. 144 CF/88)" },
    { id: "s16", week: 4, date: "25/01–31/01", phase: 1, slot: "Sáb", subjectId: "port", focus: "Pontuação, vírgula e reescrita Cebraspe" },

    { id: "s17", week: 5, date: "01/02–07/02", phase: 2, slot: "Seg", subjectId: "info", focus: "Pacote Office / LibreOffice (atalhos e fórmulas)" },
    { id: "s18", week: 5, date: "01/02–07/02", phase: 2, slot: "Qua", subjectId: "penal", focus: "Crimes contra a vida e patrimônio" },
    { id: "s19", week: 5, date: "01/02–07/02", phase: 2, slot: "Sex", subjectId: "proc", focus: "Prisões em flagrante, preventiva e temporária" },
    { id: "s20", week: 5, date: "01/02–07/02", phase: 2, slot: "Sáb", subjectId: "leg", focus: "Lei de Drogas (11.343/2006)" },
    { id: "s21", week: 6, date: "08/02–14/02", phase: 2, slot: "Seg", subjectId: "adm", focus: "Atos Administrativos (atributos e extinção)" },
    { id: "s22", week: 6, date: "08/02–14/02", phase: 2, slot: "Qua", subjectId: "est", focus: "Estatuto PC-TO / Lei Orgânica (leitura guiada)" },
    { id: "s23", week: 6, date: "08/02–14/02", phase: 2, slot: "Sex", subjectId: "port", focus: "Concordância verbal e nominal" },
    { id: "s24", week: 6, date: "08/02–14/02", phase: 2, slot: "Sáb", subjectId: "info", focus: "Planilhas (PROCV, SE, SOMASE, referências)" },
    { id: "s25", week: 7, date: "15/02–21/02", phase: 2, slot: "Seg", subjectId: "med", focus: "Traumatologia forense (instrumentos e lesões)" },
    { id: "s26", week: 7, date: "15/02–21/02", phase: 2, slot: "Qua", subjectId: "const", focus: "Organização do Estado e Administração Pública" },
    { id: "s27", week: 7, date: "15/02–21/02", phase: 2, slot: "Sex", subjectId: "leg", focus: "Lei Maria da Penha (11.340/2006)" },
    { id: "s28", week: 7, date: "15/02–21/02", phase: 2, slot: "Sáb", subjectId: "proc", focus: "Provas e cadeia de custódia" },
    { id: "s29", week: 8, date: "22/02–28/02", phase: 2, slot: "Seg", subjectId: "penal", focus: "Crimes contra a Administração Pública" },
    { id: "s30", week: 8, date: "22/02–28/02", phase: 2, slot: "Qua", subjectId: "rlm", focus: "Diagramas lógicos e argumentação" },
    { id: "s31", week: 8, date: "22/02–28/02", phase: 2, slot: "Sex", subjectId: "info", focus: "Banco de dados, nuvem e e-mail" },
    { id: "s32", week: 8, date: "22/02–28/02", phase: 2, slot: "Sáb", subjectId: "dh", focus: "DUDH e Pacto de San José da Costa Rica" },

    { id: "s33", week: 9, date: "01/03–07/03", phase: 3, slot: "Seg", subjectId: "leg", focus: "Abuso de Autoridade (13.869/2019)" },
    { id: "s34", week: 9, date: "01/03–07/03", phase: 3, slot: "Qua", subjectId: "med", focus: "Tanatologia (fenômenos cadavéricos)" },
    { id: "s35", week: 9, date: "01/03–07/03", phase: 3, slot: "Sex", subjectId: "est", focus: "Deveres, regime disciplinar e carreira PC-TO" },
    { id: "s36", week: 9, date: "01/03–07/03", phase: 3, slot: "Sáb", subjectId: "port", focus: "Colocação pronominal e funções do 'que'/'se'" },
    { id: "s37", week: 10, date: "08/03–14/03", phase: 3, slot: "Seg", subjectId: "info", focus: "Questões Cebraspe: Redes + Segurança" },
    { id: "s38", week: 10, date: "08/03–14/03", phase: 3, slot: "Qua", subjectId: "adm", focus: "Licitações (base), agentes públicos e responsabilidade" },
    { id: "s39", week: 10, date: "08/03–14/03", phase: 3, slot: "Sex", subjectId: "penal", focus: "Crimes contra a dignidade sexual e fé pública" },
    { id: "s40", week: 10, date: "08/03–14/03", phase: 3, slot: "Sáb", subjectId: "reg", focus: "Formação do Tocantins (1988) e geopolítica" },
    { id: "s41", week: 11, date: "15/03–21/03", phase: 3, slot: "Seg", subjectId: "proc", focus: "Sujeitos, medidas cautelares e nulidades" },
    { id: "s42", week: 11, date: "15/03–21/03", phase: 3, slot: "Qua", subjectId: "leg", focus: "Estatuto do Desarmamento e Crimes Hediondos" },
    { id: "s43", week: 11, date: "15/03–21/03", phase: 3, slot: "Sex", subjectId: "rlm", focus: "Análise combinatória e probabilidade básica" },
    { id: "s44", week: 11, date: "15/03–21/03", phase: 3, slot: "Sáb", subjectId: "const", focus: "Remédios constitucionais + Executivo/Judiciário" },
    { id: "s45", week: 12, date: "22/03–28/03", phase: 3, slot: "Seg", subjectId: "info", focus: "Revisão ativa: Planilhas + Navegadores + Linux" },
    { id: "s46", week: 12, date: "22/03–28/03", phase: 3, slot: "Qua", subjectId: "port", focus: "Bateria de provas antigas Cebraspe" },
    { id: "s47", week: 12, date: "22/03–28/03", phase: 3, slot: "Sex", subjectId: "adm", focus: "Improbidade Administrativa (Lei 8.429 atualizada)" },
    { id: "s48", week: 12, date: "22/03–28/03", phase: 3, slot: "Sáb", subjectId: "med", focus: "Sexologia e asfixiologia (noções cobradas)" },

    { id: "s49", week: 13, date: "29/03–04/04", phase: 4, slot: "Seg", subjectId: "info", focus: "Simulado temático Informática (50 questões)" },
    { id: "s50", week: 13, date: "29/03–04/04", phase: 4, slot: "Qua", subjectId: "penal", focus: "Revisão de erros + Discursiva (15 linhas)" },
    { id: "s51", week: 13, date: "29/03–04/04", phase: 4, slot: "Sex", subjectId: "proc", focus: "Revisão de erros + Inquérito/Prisões" },
    { id: "s52", week: 13, date: "29/03–04/04", phase: 4, slot: "Sáb", subjectId: "dh", focus: "Tratados internacionais e aplicação policial" },
    { id: "s53", week: 14, date: "05/04–11/04", phase: 4, slot: "Seg", subjectId: "port", focus: "Simulado temático Português + Discursiva" },
    { id: "s54", week: 14, date: "05/04–11/04", phase: 4, slot: "Qua", subjectId: "const", focus: "Revisão seca: Art. 5º e Art. 144 CF/88" },
    { id: "s55", week: 14, date: "05/04–11/04", phase: 4, slot: "Sex", subjectId: "leg", focus: "Lei de Tortura (9.455) e revisão geral de leis" },
    { id: "s56", week: 14, date: "05/04–11/04", phase: 4, slot: "Sáb", subjectId: "est", focus: "Revisão final do Estatuto PC-TO + questões" },
    { id: "s57", week: 15, date: "12/04–18/04", phase: 4, slot: "Seg", subjectId: "info", focus: "Revisão de erros de Informática + atalhos" },
    { id: "s58", week: 15, date: "12/04–18/04", phase: 4, slot: "Qua", subjectId: "adm", focus: "Questões: Atos, Poderes e Responsabilidade" },
    { id: "s59", week: 15, date: "12/04–18/04", phase: 4, slot: "Sex", subjectId: "rlm", focus: "Bateria cronometrada de lógica" },
    { id: "s60", week: 15, date: "12/04–18/04", phase: 4, slot: "Sáb", subjectId: "reg", focus: "Aspectos econômicos, bacias e atualidades TO" },
    { id: "s61", week: 16, date: "19/04–25/04", phase: 4, slot: "Seg", subjectId: "info", focus: "Revisão rápida (mapa mental + top 30 erros)" },
    { id: "s62", week: 16, date: "19/04–25/04", phase: 4, slot: "Qua", subjectId: "port", focus: "Revisão final + Discursiva simulada (15 linhas)" },
    { id: "s63", week: 16, date: "19/04–25/04", phase: 4, slot: "Sex", subjectId: "penal", focus: "Simulado final completo (80 questões) — correção" },
    { id: "s64", week: 16, date: "19/04–25/04", phase: 4, slot: "Sáb", subjectId: "proc", focus: "Revisão leve de prazos, súmulas e descanso ativo" }
  ],

  videos: [
    { id: "v01", subjectId: "info", title: "Redes de Computadores e Protocolos para Cebraspe", channel: "Busca YouTube", dur: "Aula", searchQuery: "redes de computadores protocolos cebraspe policia civil" },
    { id: "v02", subjectId: "info", title: "Segurança da Informação: Malware, Firewall e Backup", channel: "Busca YouTube", dur: "Aula", searchQuery: "seguranca da informacao malware backup cebraspe" },
    { id: "v03", subjectId: "info", title: "Excel e LibreOffice Calc — Fórmulas Mais Cobradas", channel: "Busca YouTube", dur: "Aula", searchQuery: "excel libreoffice calc formulas cebraspe concurso" },
    { id: "v04", subjectId: "info", title: "Linux para Concursos — Comandos e Diretórios", channel: "Busca YouTube", dur: "Aula", searchQuery: "linux comandos diretorios concursos cebraspe" },
    { id: "v05", subjectId: "port", title: "Reescrita e Pontuação no Estilo Cebraspe", channel: "Busca YouTube", dur: "Aula", searchQuery: "reescrita pontuacao cebraspe concurso" },
    { id: "v06", subjectId: "port", title: "Crase e Regência Verbal sem Enrolação", channel: "Busca YouTube", dur: "Aula", searchQuery: "crase regencia verbal cebraspe" },
    { id: "v07", subjectId: "penal", title: "Teoria do Crime e Excludentes de Ilicitude", channel: "Busca YouTube", dur: "Aula", searchQuery: "teoria do crime excludentes ilicitude policia civil" },
    { id: "v08", subjectId: "penal", title: "Crimes contra a Administração Pública (Resumo)", channel: "Busca YouTube", dur: "Aula", searchQuery: "crimes contra administracao publica policia civil" },
    { id: "v09", subjectId: "proc", title: "Inquérito Policial — Prazos e Características", channel: "Busca YouTube", dur: "Aula", searchQuery: "inquerito policial prazos caracteristicas cebraspe" },
    { id: "v10", subjectId: "proc", title: "Prisões e Cadeia de Custódia (CPP)", channel: "Busca YouTube", dur: "Aula", searchQuery: "cadeia de custodia prisoes cpp policia civil" },
    { id: "v11", subjectId: "rlm", title: "Negações e Equivalências Lógicas (MANÉ e NEYMAR)", channel: "Busca YouTube", dur: "Aula", searchQuery: "negacoes equivalencias logicas cebraspe" },
    { id: "v12", subjectId: "const", title: "Art. 144 da CF/88 — Segurança Pública", channel: "Busca YouTube", dur: "Aula", searchQuery: "artigo 144 seguranca publica cebraspe" },
    { id: "v13", subjectId: "adm", title: "Atos Administrativos e Poderes em Questões", channel: "Busca YouTube", dur: "Aula", searchQuery: "atos administrativos atributos extincao cebraspe" },
    { id: "v14", subjectId: "leg", title: "Lei de Drogas, Maria da Penha e Abuso de Autoridade", channel: "Busca YouTube", dur: "Aula", searchQuery: "lei abuso autoridade 13869 drogas maria penha" },
    { id: "v15", subjectId: "med", title: "Traumatologia e Tanatologia Forense — Resumo", channel: "Busca YouTube", dur: "Aula", searchQuery: "traumatologia tanatologia medicina legal policia civil" },
    { id: "v16", subjectId: "est", title: "Estatuto e Lei Orgânica da PC-TO", channel: "Busca YouTube", dur: "Aula", searchQuery: "estatuto policia civil tocantins pc to" },
    { id: "v17", subjectId: "dh", title: "DUDH e Pacto de San José da Costa Rica", channel: "Busca YouTube", dur: "Aula", searchQuery: "pacto san jose direitos humanos concurso policia" },
    { id: "v18", subjectId: "reg", title: "História e Geografia do Tocantins para Concursos", channel: "Busca YouTube", dur: "Aula", searchQuery: "historia e geografia do tocantins concurso pc to" }
  ],

  flashcards: [
    { id: "fc01", subjectId: "info", q: "Qual a diferença entre backup Incremental e Diferencial?", a: "Incremental copia apenas o alterado desde o último backup qualquer (qualquer tipo). Diferencial copia tudo alterado desde o último backup Completo (Full)." },
    { id: "fc02", subjectId: "info", q: "Quais as portas padrão de HTTP, HTTPS, DNS e SSH?", a: "HTTP: 80 | HTTPS: 443 | DNS: 53 | SSH: 22." },
    { id: "fc03", subjectId: "info", q: "Assinatura digital garante confidencialidade?", a: "Não. Garante autenticidade, integridade e não repúdio (irretratabilidade). Confidencialidade exige criptografar o conteúdo." },
    { id: "fc04", subjectId: "info", q: "No Linux, o que representa o diretório /etc e a permissão 755?", a: "/etc guarda arquivos de configuração. 755 significa dono = rwx (4+2+1), grupo = r-x (4+1), outros = r-x (4+1)." },
    { id: "fc05", subjectId: "port", q: "Retirar as vírgulas de uma oração adjetiva explicativa altera o quê?", a: "Em regra mantém a correção gramatical, mas altera o sentido (ela deixa de generalizar e passa a restringir)." },
    { id: "fc06", subjectId: "port", q: "Quando os verbos 'haver' e 'fazer' ficam obrigatoriamente no singular?", a: "Haver no sentido de existir/tempo decorrido, e fazer indicando tempo decorrido ou fenômeno da natureza." },
    { id: "fc07", subjectId: "penal", q: "O que significa o mnemônico LUTA na Aplicação da Lei Penal?", a: "Lugar do crime = teoria da Ubiquidade. Tempo do crime = teoria da Atividade." },
    { id: "fc08", subjectId: "penal", q: "Qual a diferença entre Concussão e Corrupção Passiva?", a: "Concussão = EXIGIR vantagem indevida. Corrupção Passiva = SOLICITAR, RECEBER ou ACEITAR promessa." },
    { id: "fc09", subjectId: "penal", q: "Qual a diferença central entre Roubo e Extorsão?", a: "No roubo o agente subtrai (prescinde da colaboração da vítima); na extorsão o comportamento da vítima é indispensável para a vantagem." },
    { id: "fc10", subjectId: "proc", q: "Quais os prazos do Inquérito Policial no CPP (regra geral)?", a: "Réu preso: 10 dias. Réu solto: 30 dias (prorrogáveis). Autoridade policial não pode arquivar o IP." },
    { id: "fc11", subjectId: "proc", q: "Diferencie flagrante preparado de flagrante esperado.", a: "Preparado (provocado): agente induz o crime e impede consumação (ilegal — Súmula 145 STF). Esperado: polícia apenas aguarda o crime acontecer (válido)." },
    { id: "fc12", subjectId: "proc", q: "O que é cadeia de custódia da prova?", a: "Conjunto de procedimentos usados para manter e documentar a história cronológica do vestígio desde a coleta até o descarte." },
    { id: "fc13", subjectId: "rlm", q: "Qual a negação e a equivalência lógica de 'P → Q'?", a: "Negação (MANÉ): P ∧ ~Q. Equivalências: contrapositiva (~Q → ~P) ou disjuntiva (~P ∨ Q)." },
    { id: "fc14", subjectId: "rlm", q: "Como se nega 'Todo policial é atento'?", a: "'Algum policial não é atento' (ou 'Pelo menos um...' / 'Existe um...'). Nunca negue 'Todo' com 'Nenhum'." },
    { id: "fc15", subjectId: "const", q: "Quando a polícia pode entrar na casa sem consentimento durante a noite?", a: "Apenas em caso de flagrante delito, desastre ou para prestar socorro. Por ordem judicial, somente durante o dia." },
    { id: "fc16", subjectId: "const", q: "Qual a diferença entre os crimes do RAÇÃO e do 3TH?", a: "RAÇÃO (Racismo e Ação de grupos armados): inafiançáveis e IMPRESCRITÍVEIS. 3TH (Tortura, Tráfico, Terrorismo e Hediondos): inafiançáveis e insuscetíveis de graça/anistia." },
    { id: "fc17", subjectId: "adm", q: "Diferencie anulação de revogação do ato administrativo.", a: "Anulação: vício de ilegalidade (ex tunc — retroage; Adm ou Judiciário). Revogação: conveniência/oportunidade (ex nunc; somente Administração)." },
    { id: "fc18", subjectId: "adm", q: "Quais são os 5 princípios expressos do Art. 37 da CF/88?", a: "LIMPE: Legalidade, Impessoalidade, Moralidade, Publicidade e Eficiência." },
    { id: "fc19", subjectId: "leg", q: "O que a Lei de Abuso de Autoridade (13.869/2019) sempre exige?", a: "Finalidade específica (dolo específico): prejudicar outrem, beneficiar a si/terceiro ou agir por mero capricho ou satisfação pessoal." },
    { id: "fc20", subjectId: "leg", q: "No Art. 28 da Lei de Drogas (porte para consumo) cabe prisão?", a: "Não. Prevê advertência, prestação de serviços à comunidade ou medida educativa — sem pena privativa de liberdade." },
    { id: "fc21", subjectId: "est", q: "Onde conferir prazos disciplinares e atribuições do Oficial Investigador?", a: "Sempre na versão atualizada do Estatuto / Lei Orgânica da PC-TO indicada no edital — nunca assumir regras da Lei 8.112 federal." },
    { id: "fc22", subjectId: "med", q: "Qual a diferença entre zona de tatuagem e zona de esfumaçamento?", a: "Tatuagem: grãos de pólvora incrustados na pele (não sai lavando). Esfumaçamento (tisnado): depósito de fuligem superficial (sai ao lavar)." },
    { id: "fc23", subjectId: "dh", q: "Quando um tratado de Direitos Humanos tem status de Emenda Constitucional?", a: "Quando aprovado em cada Casa do Congresso Nacional, em 2 turnos, por 3/5 dos votos (Art. 5º, §3º CF/88)." },
    { id: "fc24", subjectId: "reg", q: "Diferencie a criação e a instalação oficial do Estado do Tocantins.", a: "Criado pela CF/88 em 05/10/1988 (desmembrado de Goiás) e instalado oficialmente em 01/01/1989 (capital provisória: Miracema)." },
    { id: "fc25", subjectId: "info", q: "Qual a tecla de atalho para localizar no Windows (Explorador de Arquivos) e no Word?", a: "Windows + E abre o Explorador; no Word, Ctrl + F abre Localizar/Buscar." },
    { id: "fc26", subjectId: "info", q: "O que diferencia RAM de ROM?", a: "RAM é memória volátil (perde o conteúdo ao desligar) e de leitura/escrita; ROM é não volátil, gravada de fábrica, usada para firmware/BIOS." },
    { id: "fc27", subjectId: "info", q: "Para que serve o DNS?", a: "Traduzir nomes de domínio (ex.: www.exemplo.com) para endereços IP, permitindo acessar sites pelo nome." },
    { id: "fc28", subjectId: "info", q: "Qual a diferença entre vírus, worm e trojan?", a: "Vírus precisa de hospedeiro e ação do usuário; worm se espalha sozinho pela rede; trojan se disfarça de programa legítimo para enganar o usuário." },
    { id: "fc29", subjectId: "info", q: "No Excel/Calc, o que faz a referência absoluta $A$1?", a: "Trava linha e coluna ao copiar a fórmula: o $ antes da letra fixa a coluna e o $ antes do número fixa a linha." },
    { id: "fc30", subjectId: "info", q: "O que é nuvem (cloud) e qual a diferença entre IaaS, PaaS e SaaS?", a: "IaaS = infraestrutura (servidores/redes); PaaS = plataforma para desenvolver aplicações; SaaS = software pronto usado pela internet (ex.: e-mail online)." },
    { id: "fc31", subjectId: "port", q: "O que é uma oração adjetiva restritiva e como ela se diferencia da explicativa?", a: "Restritiva: sem vírgulas, restringe/limita o antecedente (ex.: 'Os alunos que estudaram foram aprovados'). Explicativa: entre vírgulas, só comenta uma característica já conhecida." },
    { id: "fc32", subjectId: "port", q: "Quando usar vírgula antes de 'e' ligando orações?", a: "Quando há mudança de sujeito ou oração independente (ex.: 'Estudei muito, e fui aprovado'), ou para separar elementos de enumeração." },
    { id: "fc33", subjectId: "port", q: "Como se nega corretamente a frase 'Todos os aprovados fizeram o curso' (equivalência Cebraspe)?", a: "'Alguns aprovados não fizeram o curso' / 'Pelo menos um aprovado não fez o curso'. Nunca trocar 'todos' por 'nenhum'." },
    { id: "fc34", subjectId: "port", q: "Qual a diferença entre função da linguagem referencial e emotiva?", a: "Referencial: foco na mensagem/informação (texto informativo). Emotiva: foco no emissor, expressa sentimentos/opiniões (texto subjetivo)." },
    { id: "fc35", subjectId: "port", q: "Quando o uso da crase é obrigatório, facultativo e proibido?", a: "Obrigatório: antes de palavra feminina com artigo definido (à). Facultativo: antes de pronomes possessivos femininos (à minha mãe). Proibido: antes de verbos, masculinos, pronomes pessoais e em expressões como 'a pé'." },
    { id: "fc36", subjectId: "port", q: "Qual a regra de concordância com 'um dos que' e 'a maioria dos alunos'?", a: "'Um dos que...' admite verbo no singular ou plural (ambos corretos). 'A maioria dos alunos' concorda com o núcleo 'maioria' (singular) ou com o plural especificador — as duas formas são aceitas." },
    { id: "fc37", subjectId: "port", q: "O que são palavras parônimas e homônimas? Dê exemplos.", a: "Homônimas: mesmo som/escrita, sentidos diferentes (manga). Parônimas: grafia/pronúncia parecidas, sentidos diferentes (descrição x discrição; flagrante x fragrante)." },
    { id: "fc38", subjectId: "port", q: "Como reescrever sem alterar o sentido: 'Os candidatos que chegarem atrasados não farão a prova'?", a: "Mantendo a restritiva sem vírgulas e trocando por estrutura equivalente: 'Candidato atrasado não fará a prova' ou 'Não fará a prova quem chegar atrasado'." },
    { id: "fc39", subjectId: "penal", q: "O que é erro de tipo e erro de proibição?", a: "Erro de tipo: desconhece elemento do fato (exclui o dolo). Erro de proibição: desconhece a ilicitude (afasta a culpabilidade, se inevitável)." },
    { id: "fc40", subjectId: "penal", q: "Qual a diferença entre dolo direto, dolo eventual e culpa consciente?", a: "Direto: quer o resultado. Eventual: assume o risco de produzi-lo. Culpa consciente: prevê o resultado, mas confia que ele não ocorrerá." },
    { id: "fc41", subjectId: "penal", q: "O que são excludentes de ilicitude? Cite as quatro do Código Penal.", a: "Estado de necessidade, legítima defesa, estrito cumprimento do dever legal e exercício regular de direito (art. 23 do CP)." },
    { id: "fc42", subjectId: "penal", q: "Diferencie tentativa de crime impossível.", a: "Tentativa: inicia a execução, mas não consome por circunstâncias alheias. Crime impossível (art. 17): meio ineficaz ou objeto impróprio — não se pune." },
    { id: "fc43", subjectId: "penal", q: "Qual a pena do homicídio simples e da sua forma qualificada?", a: "Simples (art. 121): reclusão de 6 a 12 anos. Qualificado (motivo torpe, feminicídio etc.): reclusão de 12 a 30 anos." },
    { id: "fc44", subjectId: "penal", q: "O que caracteriza o crime de furto qualificado?", a: "Furto com destruição/rompimento de obstáculo, abuso de confiança, fraude, escalada ou concurso de pessoas (art. 155, §4º)." },
    { id: "fc45", subjectId: "penal", q: "Qual a diferença entre estelionato e fraude no comércio?", a: "Estelionato (art. 171): induz/erra a vítima para obter vantagem ilícita em prejuízo alheio. Fraude no comércio (art. 176): engana o consumidor sobre qualidade/quantidade da mercadoria." },
    { id: "fc46", subjectId: "proc", q: "O que é flagrante presumido (quase flagrante)?", a: "Quando o agente é encontrado, logo depois do fato, com instrumentos, armas ou objetos que façam presumir ser ele o autor (art. 302, IV, CPP)." },
    { id: "fc47", subjectId: "proc", q: "Quais são os requisitos da prisão preventiva (art. 312 CPP)?", a: "Prova da existência do crime e indício suficiente de autoria, mais perigo concreto: garantia da ordem pública/econômica, conveniência da instrução ou assegurar aplicação da lei penal." },
    { id: "fc48", subjectId: "proc", q: "Em que casos cabe prisão temporária?", a: "Crimes graves taxativos (Lei 7.960/89), quando indispensável às investigações e havendo fundadas razões de autoria/participação; prazo inicial de 5 dias, prorrogável." },
    { id: "fc49", subjectId: "proc", q: "Qual o prazo para a autoridade policial concluir o inquérito e o que ocorre se o réu estiver preso?", a: "Regra: 10 dias com réu preso e 30 dias com réu solto (art. 10 CPP), contados da comunicação da prisão ou da instauração." },
    { id: "fc50", subjectId: "proc", q: "O que é o exame de corpo de delito e quando é indispensável?", a: "Prova pericial sobre vestígios materiais do crime; é indispensável quando o crime deixar vestígios (art. 158 CPP), não podendo ser suprida só pela confissão." },
    { id: "fc51", subjectId: "proc", q: "Diferencie interceptação telefônica de quebra de sigilo telefônico (dados).", a: "Interceptação: escuta do conteúdo da conversa (Lei 9.296/96). Quebra de dados: acesso a registros/metadados (ex.: ERB, extrato) — regimes jurídicos distintos." },
    { id: "fc52", subjectId: "proc", q: "O que é a cadeia de custódia e quem são seus agentes (CPP)?", a: "Conjunto de procedimentos para preservar e documentar a história do vestígio; envolve agente de polícia, perito oficial e demais agentes que tenham contato com a prova." },
    { id: "fc53", subjectId: "rlm", q: "Qual o valor lógico de P ∧ ~P e de P ∨ ~P?", a: "P ∧ ~P é sempre falso (contradição). P ∨ ~P é sempre verdadeiro (tautologia)." },
    { id: "fc54", subjectId: "rlm", q: "Como negar 'P ∧ Q' e 'P ∨ Q' (De Morgan)?", a: "~(P ∧ Q) = ~P ∨ ~Q. ~(P ∨ Q) = ~P ∧ ~Q." },
    { id: "fc55", subjectId: "rlm", q: "Qual a negação de 'Se você estudar, então passará' (P → Q)?", a: "MANÉ: mantém P e nega Q: 'Você estudou e não passou' (P ∧ ~Q)." },
    { id: "fc56", subjectId: "rlm", q: "Como negar 'Todo A é B' e 'Algum A é B'?", a: "Todo A é B → Algum A não é B. Algum A é B → Nenhum A é B." },
    { id: "fc57", subjectId: "rlm", q: "Quantas sequências de 3 letras distintas podem ser formadas com A, B, C, D, E?", a: "Arranjo: 5 × 4 × 3 = 60 sequências." },
    { id: "fc58", subjectId: "rlm", q: "De quantas formas 5 pessoas podem sentar em 5 cadeiras em fila?", a: "Permutação: 5! = 120 formas." },
    { id: "fc59", subjectId: "rlm", q: "Ao lançar um dado justo, qual a probabilidade de sair número par?", a: "3/6 = 1/2 = 50% (2, 4 e 6 entre os 6 resultados possíveis)." },
    { id: "fc60", subjectId: "rlm", q: "Qual a diferença entre arranjo e combinação?", a: "Arranjo: a ordem importa (senhas). Combinação: a ordem não importa (grupos/comissões)." },
    { id: "fc61", subjectId: "const", q: "Quais são os remédios constitucionais e suas finalidades?", a: "Habeas corpus (liberdade de locomoção), habeas data (acesso a dados pessoais), mandado de segurança (direito líquido e certo), mandado de injunção (falta de norma regulamentadora) e ação popular (lesão ao patrimônio público)." },
    { id: "fc62", subjectId: "const", q: "Quando cabe habeas corpus e qual o prazo de apresentação do preso em audiência de custódia?", a: "HC contra violência/coação ilegal à liberdade de locomoção. Audiência de custódia: em até 24 horas após a prisão em flagrante." },
    { id: "fc63", subjectId: "const", q: "O que diz o Art. 144 da CF sobre segurança pública?", a: "Dever do Estado, exercido para preservação da ordem pública e incolumidade das pessoas e do patrimônio, por meio dos órgãos listados (PF, PRF, PC, PM, BM, entre outros)." },
    { id: "fc64", subjectId: "const", q: "Qual a competência da Polícia Civil segundo o Art. 144, §4º?", a: "Apuração de infrações penais (exceto militares) e exercício das funções de polícia judiciária e perícia, dirigidas pelo Delegado de Polícia de carreira." },
    { id: "fc65", subjectId: "const", q: "Quais direitos são assegurados ao preso no Art. 5º, LXIII-LXVII?", a: "Informação dos direitos, assistência da família/advogado, identificação dos responsáveis, assistência religiosa, respeito à integridade física/moral e vedação de penas cruéis." },
    { id: "fc66", subjectId: "const", q: "O que são direitos sociais (Art. 6º)? Cite exemplos.", a: "Educação, saúde, alimentação, trabalho, moradia, transporte, lazer, segurança, previdência social, proteção à maternidade/infância e assistência aos desamparados." },
    { id: "fc67", subjectId: "const", q: "Qual a diferença entre crimes inafiançáveis e imprescritíveis?", a: "Inafiançável: não cabe fiança (ex.: racismo, ação de grupos armados). Imprescritível: o tempo não apaga a punibilidade (racismo e ação de grupos armados)." },
    { id: "fc68", subjectId: "const", q: "O que é o princípio da presunção de inocência (Art. 5º, LVII)?", a: "Ninguém será considerado culpado até o trânsito em julgado de sentença penal condenatória." },
    { id: "fc69", subjectId: "adm", q: "O que é poder vinculado e poder discricionário?", a: "Vinculado: a lei determina todos os elementos do ato. Discricionário: a lei permite margem de escolha quanto ao motivo/objeto, dentro dos limites legais." },
    { id: "fc70", subjectId: "adm", q: "Cite os atributos do ato administrativo.", a: "Presunção de legitimidade, imperatividade, autoexecutoriedade e tipicidade." },
    { id: "fc71", subjectId: "adm", q: "O que é a Súmula 473 do STF sobre anulação e revogação?", a: "A Administração pode anular seus próprios atos ilegais (deles não nascem direitos) e revogar os válidos por conveniência/oportunidade, respeitados direitos adquiridos e a apreciação judicial." },
    { id: "fc72", subjectId: "adm", q: "O que é abuso de poder e suas duas formas?", a: "Excesso de poder (ultrapassa a competência) e desvio de finalidade (pratica o ato para fim diverso do interesse público)." },
    { id: "fc73", subjectId: "adm", q: "Qual a diferença entre convalidação e anulação?", a: "Convalidação sana vícios sanáveis (competência relativa e forma não essencial) com efeitos retroativos. Anulação desfaz o ato ilegal, em regra com efeitos ex tunc." },
    { id: "fc74", subjectId: "adm", q: "O que é responsabilidade civil do Estado e quando é subjetiva?", a: "Regra: responsabilidade objetiva (teoria do risco administrativo) por danos causados por agentes públicos. Subjetiva quando exige prova de dolo/culpa (ex.: omissão específica)." },
    { id: "fc75", subjectId: "adm", q: "O que é o poder de polícia?", a: "Faculdade de limitar direitos em nome do interesse público (segurança, saúde, ordem), com discricionariedade, autoexecutoriedade e coercibilidade." },
    { id: "fc76", subjectId: "adm", q: "Diferencie autotutela de controle hierárquico.", a: "Autotutela: a própria Administração anula/revoga seus atos (Súmulas 346/473 STF). Controle hierárquico: superior revisa atos do subordinado dentro da mesma pessoa jurídica." },
    { id: "fc77", subjectId: "leg", q: "O que prevê o Art. 28 da Lei de Drogas para porte para consumo pessoal?", a: "Advertência, prestação de serviços à comunidade e medida educativa de comparecimento a programa — sem pena privativa de liberdade." },
    { id: "fc78", subjectId: "leg", q: "Quais são as penas do tráfico de drogas (Art. 33)?", a: "Reclusão de 5 a 15 anos e multa. O tráfico privilegiado (§4º) reduz a pena de 1/6 a 2/3 para o réu primário de bons antecedentes." },
    { id: "fc79", subjectId: "leg", q: "Quais são as medidas protetivas de urgência da Lei Maria da Penha?", a: "Afastamento do lar, proibição de aproximação/contato, suspensão de visitas, acompanhamento policial e encaminhamento a programas de proteção (arts. 18 a 24)." },
    { id: "fc80", subjectId: "leg", q: "Em que consiste o crime de abuso de autoridade (Lei 13.869/2019)?", a: "Agir com finalidade específica de prejudicar outrem, beneficiar a si/terceiro ou por mero capricho/satisfação pessoal, no exercício ou em razão da função." },
    { id: "fc81", subjectId: "leg", q: "O que caracteriza o crime de tortura (Lei 9.455/97)?", a: "Constranger alguém com violência/grave ameaça, causando sofrimento físico ou mental, para obter confissão/informação, provocar ação/omissão ou por discriminação racial/religiosa." },
    { id: "fc82", subjectId: "leg", q: "Quais crimes são hediondos (Lei 8.072/90)? Cite exemplos.", a: "Homicídio qualificado, latrocínio, extorsão mediante sequestro, estupro, epidemia com morte, falsificação de medicamentos, entre outros taxativos." },
    { id: "fc83", subjectId: "leg", q: "O que diz a Lei de Desarmamento (10.826/03) sobre porte ilegal de arma?", a: "Porte sem autorização em local público é crime; há tipos distintos para arma de uso permitido e restrito, com penas diferentes." },
    { id: "fc84", subjectId: "leg", q: "Qual a diferença entre feminicídio e homicídio qualificado?", a: "Feminicídio é qualificadora do homicídio contra mulher por razões da condição de sexo feminino (violência doméstica/familiar ou menosprezo/discriminação)." },
    { id: "fc85", subjectId: "est", q: "Onde estão previstas a organização e as atribuições da PC-TO?", a: "No Estatuto/Lei Orgânica da PC-TO e na Constituição Estadual, sempre na versão vigente indicada no edital — conferir a lei atualizada antes de estudar." },
    { id: "fc86", subjectId: "est", q: "Quais são os cargos de carreira da PC-TO previstos no Estatuto?", a: "Delegado de Polícia, Oficial Investigador, Escrivão, Perito Oficial, Agente de Polícia e demais cargos da lei estadual vigente (conferir o edital)." },
    { id: "fc87", subjectId: "est", q: "O que é sindicância e processo administrativo disciplinar (PAD)?", a: "Sindicância: apuração preliminar de irregularidade. PAD: processo formal para apurar infração disciplinar grave, com contraditório e ampla defesa, podendo resultar em demissão." },
    { id: "fc88", subjectId: "est", q: "Quais são deveres básicos do policial civil?", a: "Cumprir ordens legais, zelar pela disciplina e hierarquia, guardar sigilo funcional, tratar com urbanidade e manter conduta compatível com a função (conferir o Estatuto vigente)." },
    { id: "fc89", subjectId: "est", q: "O que é hierarquia na PC-TO e por que ela importa?", a: "Escalão de autoridade que organiza comando e disciplina; ordens legais devem ser cumpridas, ressalvada manifestação sobre ilegalidade manifesta." },
    { id: "fc90", subjectId: "est", q: "Como funcionam férias, licenças e afastamentos do policial civil?", a: "Regidos pelo Estatuto dos Servidores do Estado do Tocantins e pela lei orgânica da PC-TO (conferir prazos e hipóteses na legislação vigente)." },
    { id: "fc91", subjectId: "est", q: "O que é transgressão disciplinar e como se classificam as penalidades?", a: "Violação de dever funcional. Penalidades típicas: advertência, suspensão, demissão, cassação de aposentadoria/disponibilidade e multa, conforme a lei estadual." },
    { id: "fc92", subjectId: "est", q: "Qual a importância de ler o edital e a lei orgânica atualizada da PC-TO?", a: "Evita estudar regras de outros estados ou da Lei 8.112 federal; prazos, cargos e atribuições mudam por lei estadual e devem ser conferidos na fonte oficial." },
    { id: "fc93", subjectId: "est", q: "O que é estágio probatório na carreira policial?", a: "Período inicial de avaliação de aptidão e desempenho do servidor antes da estabilidade, com critérios de assiduidade, disciplina, eficiência e idoneidade (conferir a lei vigente)." },
    { id: "fc94", subjectId: "med", q: "O que estuda a traumatologia forense?", a: "As lesões produzidas por agentes físicos, químicos e biológicos no corpo humano, sua natureza, mecanismo e datação." },
    { id: "fc95", subjectId: "med", q: "Diferencie lesão contusa, incisa e perfurocontusa.", a: "Contusa: pancada (equimose, escoriação, fratura). Incisa: instrumento cortante (bordas regulares). Perfurocontusa: projétil de arma de fogo (orifício com zona de contusão)." },
    { id: "fc96", subjectId: "med", q: "O que é equimose e qual sua evolução de cores?", a: "Extravasamento de sangue nos tecidos por trauma. Evolução: vermelha → azulada → esverdeada → amarelada → desaparece (pode ajudar a estimar a data)." },
    { id: "fc97", subjectId: "med", q: "O que são fenômenos cadavéricos abióticos imediatos e consecutivos?", a: "Imediatos: parada cardiorrespiratória, perda da consciência e insensibilidade. Consecutivos: resfriamento, livores, rigidez, desidratação e mancha verde." },
    { id: "fc98", subjectId: "med", q: "Explique livor mortis e rigidez cadavérica.", a: "Livor: manchas de hipóstase por gravidade (aparecem ~1-3h). Rigidez: enrijecimento muscular por esgotamento do ATP (começa ~2-4h, completa ~8-12h)." },
    { id: "fc99", subjectId: "med", q: "O que é tanatologia forense?", a: "Ramo da medicina legal que estuda a morte, seus sinais, diagnóstico e estimativa do tempo de morte (cronotanatognose)." },
    { id: "fc100", subjectId: "med", q: "Qual a diferença entre ferida incisa e lacero-contusa?", a: "Incisa: bordas finas e regulares, instrumento cortante. Lacero-contusa: bordas irregulares, pontes de tecido íntegro, instrumento contundente." },
    { id: "fc101", subjectId: "med", q: "O que é o exame de corpo de delito indireto?", a: "Quando os vestígios desapareceram, a prova é feita por depoimentos e documentos que supram a falta do exame direto (art. 167 CPP)." },
    { id: "fc102", subjectId: "med", q: "Para que serve a necropsia médico-legal?", a: "Determinar a causa e o mecanismo da morte em casos de morte violenta ou suspeita, com exame externo e interno do cadáver." },
    { id: "fc103", subjectId: "dh", q: "O que é a Declaração Universal dos Direitos Humanos (DUDH)?", a: "Documento da ONU de 1948 com 30 artigos de direitos civis, políticos, econômicos, sociais e culturais; não é tratado vinculante, mas referência universal." },
    { id: "fc104", subjectId: "dh", q: "O que é o Pacto de San José da Costa Rica?", a: "Convenção Americana sobre Direitos Humanos (1969), ratificada pelo Brasil em 1992, que protege direitos civis/políticos e cria a Corte Interamericana." },
    { id: "fc105", subjectId: "dh", q: "Qual a hierarquia dos tratados de direitos humanos no Brasil?", a: "Regra: supralegal (acima da lei, abaixo da CF). Com quórum do Art. 5º, §3º: status de emenda constitucional." },
    { id: "fc106", subjectId: "dh", q: "O que são direitos de primeira, segunda e terceira geração?", a: "1ª: civis/políticos (liberdade). 2ª: sociais/econômicos/culturais (igualdade material). 3ª: coletivos/difusos (meio ambiente, paz, desenvolvimento)." },
    { id: "fc107", subjectId: "dh", q: "O que é o princípio da dignidade da pessoa humana?", a: "Fundamento da República (Art. 1º, III CF) que assegura valor intrínseco a cada pessoa e orienta todos os direitos fundamentais." },
    { id: "fc108", subjectId: "dh", q: "Qual o papel da Corte Interamericana de Direitos Humanos?", a: "Julgar casos de violação da Convenção Americana e emitir opiniões consultivas; suas decisões são obrigatórias para o Brasil." },
    { id: "fc109", subjectId: "dh", q: "O que é tortura em direitos humanos e qual sua vedação?", a: "Tratamento cruel, desumano ou degradante; é proibida absolutamente pela CF (Art. 5º, III) e por tratados internacionais, sem exceções." },
    { id: "fc110", subjectId: "dh", q: "O que são direitos humanos x direitos fundamentais?", a: "Direitos humanos: universais, reconhecidos internacionalmente. Fundamentais: positivados na Constituição de um Estado." },
    { id: "fc111", subjectId: "dh", q: "O que significa o princípio da proibição do retrocesso social?", a: "Uma vez concretizado um direito social, o Estado não pode suprimi-lo sem justificativa proporcional, preservando o núcleo essencial." },
    { id: "fc112", subjectId: "reg", q: "Quando foi criado e instalado o Estado do Tocantins?", a: "Criado pela Constituição de 1988 (05/10/1988), desmembrado de Goiás, e instalado em 01/01/1989." },
    { id: "fc113", subjectId: "reg", q: "Qual foi a capital provisória e a definitiva do Tocantins?", a: "Provisória: Miracema do Tocantins. Definitiva: Palmas, inaugurada em 1989/1990." },
    { id: "fc114", subjectId: "reg", q: "Quais são os biomas predominantes no Tocantins?", a: "Cerrado (majoritário) e Amazônia Legal (norte do estado), com áreas de transição." },
    { id: "fc115", subjectId: "reg", q: "Quais são os principais rios do Tocantins?", a: "Rio Tocantins (principal), Araguaia (divisa oeste), Sono, Javaés e Formoso, entre outros." },
    { id: "fc116", subjectId: "reg", q: "Qual a base da economia tocantinense?", a: "Agropecuária (soja, milho, pecuária), energia elétrica (hidrelétricas do Tocantins) e mineração." },
    { id: "fc117", subjectId: "reg", q: "Quem foi o primeiro governador do Tocantins?", a: "José Wilson Siqueira Campos, primeiro governador eleito após a instalação do estado." },
    { id: "fc118", subjectId: "reg", q: "O que foi o Projeto Rio Formoso e a construção de Palmas?", a: "Palmas foi planejada pelo arquiteto Luiz Fernando Cruvinel Teixeira; o Rio Formoso recebeu projeto de irrigação voltado ao agronegócio." },
    { id: "fc119", subjectId: "reg", q: "Quais são os limites geográficos do Tocantins?", a: "Pará e Maranhão (norte), Piauí e Bahia (leste), Goiás (sul) e Mato Grosso/Pará (oeste)." },
    { id: "fc120", subjectId: "reg", q: "Qual a importância da hidrelétrica de Lajeado (Luís Eduardo Magalhães)?", a: "Usina no Rio Tocantins que abastece o estado e impulsiona a economia/industrialização local." }
  ]
};