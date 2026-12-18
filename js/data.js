/* Conteúdo do portfólio. Para incluir um projeto, acrescente um objeto em PROJECTS.
   Campos de texto aceitam {pt, en}. stage.type: gallery | compare | devices | live | canvas | hotspots | widget | pubs */
window.PROFILE = {
  name: "Renato Souza Santana Filho",
  short: "Renato Souza Santana Filho",
  role: { pt: "Engenheiro biomédico · Mestrando na Universidade Federal de Uberlândia (UFU)", en: "Biomedical engineer · MSc student at Federal University of Uberlândia (UFU)" },
  roleShort: { pt: "Engenheiro biomédico · Mestrando na UFU", en: "Biomedical engineer · MSc student at UFU" },
  bio: {
    pt: "Trabalho entre hardware, modelagem 3D, sinais biomédicos e aplicativos. No mestrado, desenvolvo um sistema de predição de quedas em idosos com IA e monitoramento de sinais vitais.",
    en: "I work across hardware, 3D modeling, biomedical signals and apps. In my MSc I am building a fall-prediction system for older adults using AI and vital-sign monitoring."
  },
  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/renatosantanafilho/" },
    { label: "Lattes", url: "https://busca-cv-lattes.cnpq.br/curriculo/0408104432461045" },
    { label: "GitHub", url: "https://github.com/renato-santana-filho" }
  ],
  timeline: [
    { y: "2021–25", t: { pt: "Engenharia Biomédica · Universidade Federal de Uberlândia (UFU)", en: "BSc Biomedical Eng. · Federal University of Uberlândia (UFU)" } },
    { y: "2022–25", t: { pt: "PET Engenharia Biomédica", en: "PET Biomedical Eng. (tutorial program)" } },
    { y: "2024–25", t: { pt: "EyePro · P&D de protótipos em oftalmologia", en: "EyePro · ophthalmic prototype R&D" } },
    { y: "2025–26", t: { pt: "Raft3D · coordenação de projetos em CAD", en: "Raft3D · CAD project coordination" } },
    { y: "2026–", t: { pt: "Mestrado · predição de quedas (CAPES)", en: "MSc · fall prediction (CAPES)" } }
  ],
  skills: ["Inventor", "Fusion 360", "SolidWorks", "Onshape", "Meshmixer", "Blender", "Impressão 3D", "KiCad", "EasyEDA", "STM32", "ESP32", "Arduino", "Python", "R", "Android", "Supabase", "Flutter", "Firebase", "Web", "LaTeX"]
};

window.TABS = [
  { id: "saude", label: { pt: "Saúde e tecnologia assistiva", en: "Health and assistive tech" }, short: { pt: "Saúde", en: "Health" } },
  { id: "sinais", label: { pt: "Eletrônica e sinais", en: "Electronics and signals" }, short: { pt: "Sinais", en: "Signals" } },
  { id: "apps", label: { pt: "Apps e sistemas", en: "Apps and systems" }, short: { pt: "Apps", en: "Apps" } },
  { id: "hardware", label: { pt: "Hardware e CAD", en: "Hardware and CAD" }, short: { pt: "CAD", en: "CAD" } },
  { id: "pesquisa", label: { pt: "Pesquisa", en: "Research" }, short: { pt: "Pesquisa", en: "Research" } }
];

const I = "assets/img/";

window.PROJECTS = [
  /* ───────── SAÚDE ───────── */
  {
    id: "aegis", tab: "saude", year: "2026–",
    title: { pt: "Aegis Fall AI", en: "Aegis Fall AI" },
    tagline: { pt: "Predição de quedas em idosos com IA e sinais vitais", en: "Fall prediction for older adults with AI and vital signs" },
    problem: { pt: "Quedas são uma das principais causas de lesão em idosos, e a maioria dos sistemas só reage depois que a queda acontece.", en: "Falls are a leading cause of injury in older adults, and most systems only react after the fall." },
    solution: { pt: "App Android que coleta, por Bluetooth, os sinais de um relógio (iSmarch X6) e de uma cinta cardíaca (Polar H10), envia ao Supabase e alimenta um painel. As métricas (FC, VFC, respiração) são calculadas a partir do sinal bruto com métodos publicados, e o relógio é validado contra a cinta.", en: "Android app that collects, over Bluetooth, signals from a smartwatch (iSmarch X6) and a chest strap (Polar H10), sends them to Supabase and feeds a dashboard. Metrics (HR, HRV, respiration) are computed from the raw signal with published methods, and the watch is validated against the strap." },
    role: { pt: "Autor — projeto de mestrado", en: "Author — MSc project" },
    team: { pt: "Orientação: Prof. Eduardo L. M. Naves (UFU)", en: "Advisor: Prof. Eduardo L. M. Naves (UFU)" },
    tech: ["Android", "Supabase", "Python", "BLE"],
    links: [],
    thumb: { kind: "icon", glyph: "pulse" },
    stage: { type: "multi", modes: [
      { label: { pt: "Sinais", en: "Signals" }, stage: { type: "canvas", anim: "vitals", note: { pt: "Sinais sintéticos, só para ilustrar", en: "Synthetic signals, for illustration" } } },
      { label: { pt: "App", en: "App" }, stage: { type: "devices", items: [{ frame: "phone", src: I + "aegis-app-inicio.webp", bare: true }, { frame: "phone", src: I + "aegis-app-sessao.webp" }] }, note: { pt: "App Android: conexão com o relógio e sessão guiada do protocolo", en: "Android app: watch connection and guided protocol session" } },
      { label: { pt: "Painel", en: "Dashboard" }, stage: { type: "devices", items: [{ frame: "tablet", src: I + "aegis-painel-familiar.webp", dark: true }, { frame: "tablet", src: I + "aegis-painel-operador.webp", dark: true }] }, note: { pt: "Painel web: modo familiar e modo operador (dados de teste)", en: "Web dashboard: family and operator modes (test data)" } }
    ] }
  },
  {
    id: "bengala", tab: "saude", year: "2024",
    title: { pt: "Bengala eletrônica", en: "Electronic cane" },
    tagline: { pt: "Protótipo de baixo custo para pessoas com deficiência visual ou surdocegas", en: "Low-cost prototype for visually impaired or deafblind people" },
    problem: { pt: "A bengala comum só encontra o que está no chão. Obstáculos na altura do tronco e da cabeça passam despercebidos.", en: "A regular cane only finds what is on the ground. Obstacles at chest and head height go unnoticed." },
    solution: { pt: "Dois sensores de distância, um voltado para cima e outro para baixo, monitoram o caminho continuamente. O gráfico ao lado redesenha a medição registrada no relatório da disciplina.", en: "Two distance sensors, one aimed up and one down, continuously scan the path. The chart redraws the measurement recorded in the course report." },
    role: { pt: "Coautor", en: "Co-author" },
    team: { pt: "Lino, S. O.; Santana Filho, R. S.; Orpheu, G. A. G.; Silva, G. L.", en: "Lino, S. O.; Santana Filho, R. S.; Orpheu, G. A. G.; Silva, G. L." },
    tech: ["Arduino"],
    links: [{ label: { pt: "Capítulo · Springer IFMBE 2025", en: "Chapter · Springer IFMBE 2025" }, url: "https://doi.org/10.1007/978-3-031-93646-3_26" }],
    thumb: { kind: "icon", glyph: "cane" },
    stage: { type: "canvas", anim: "cane", note: { pt: "Simulação interativa dos sensores superior e inferior · alterne os obstáculos acima", en: "Interactive upper & lower sensor simulation · switch obstacles above" } }
  },
  {
    id: "mouse", tab: "saude", year: "2022",
    title: { pt: "Mouse adaptado", en: "Adapted mouse" },
    tagline: { pt: "Para quem tem limitação motora nos membros superiores", en: "For people with upper-limb motor limitations" },
    problem: { pt: "O PET identificou alunos da escola de educação básica da UFU (ESEBA) que não conseguiam usar um mouse comum.", en: "The PET group found students at UFU's basic-education school (ESEBA) who could not use a regular mouse." },
    solution: { pt: "Dispositivo impresso em 3D que pode ser usado com cotovelo ou pés. Dois cilindros movem o cursor de forma independente nos eixos x e y, com botões grandes e software de configuração de sensibilidade.", en: "3D-printed device usable with elbows or feet. Two rollers move the cursor independently on x and y, with large buttons and sensitivity-setting software." },
    role: { pt: "Coautor", en: "Co-author" },
    team: { pt: "Novais, J. V. C.; Santana Filho, R. S.; Lino, S. O.; Souza, T. B. C.; Soares, A. B.", en: "Novais, J. V. C.; Santana Filho, R. S.; Lino, S. O.; Souza, T. B. C.; Soares, A. B." },
    tech: ["Impressão 3D"],
    links: [{ label: { pt: "Artigo · XIV SEB 2022", en: "Paper · XIV SEB 2022" }, url: "https://doi.org/10.5281/zenodo.7492344" }],
    thumb: { kind: "img", src: I + "mouse-botoes.webp" },
    stage: { type: "compare", a: { src: I + "mouse-cad-2.webp", cap: { pt: "Modelo 3D", en: "3D model" } }, b: { src: I + "mouse-roletes.webp", cap: { pt: "Protótipo impresso", en: "Printed prototype" } },
      extra: [I + "mouse-joystick.webp", I + "mouse-botoes.webp", I + "mouse-software.webp"] }
  },
  {
    id: "pressao", tab: "saude", year: "2024–25",
    title: { pt: "Medidor de pressão oscilométrico", en: "Oscillometric BP monitor" },
    tagline: { pt: "Portátil, não invasivo e conectado a um app", en: "Portable, non-invasive and app-connected" },
    problem: { pt: "A pressão medida só no consultório não mostra as variações ao longo do dia, o que dificulta o controle da hipertensão.", en: "Blood pressure measured only at the clinic misses daily variation, making hypertension harder to manage." },
    solution: { pt: "Sensor de pressão com amplificador de instrumentação, bomba e válvula solenoide controladas por ESP32 e envio dos dados por Wi-Fi a um app. O protótipo é aberto e funcional. Falta calibração clínica.", en: "Pressure sensor with instrumentation amplifier, pump and solenoid valve driven by an ESP32, sending data over Wi-Fi to an app. The open prototype works; clinical calibration is still pending." },
    role: { pt: "Coautor", en: "Co-author" },
    team: { pt: "Primo, L. M.; Rodrigues, R. N.; Santana Filho, R. S.; Soares, A. B.; Oliveira, S. R. J.", en: "Primo, L. M.; Rodrigues, R. N.; Santana Filho, R. S.; Soares, A. B.; Oliveira, S. R. J." },
    tech: ["ESP32", "KiCad", "EasyEDA", "Impressão 3D"],
    links: [{ label: { pt: "Artigo · XVI SEB 2025", en: "Paper · XVI SEB 2025" }, url: "https://doi.org/10.5281/zenodo.17364684" }],
    thumb: { kind: "img", src: I + "pressao-prototipo.webp" },
    stage: { type: "canvas", anim: "osc", note: { pt: "Simulação do método oscilométrico", en: "Simulation of the oscillometric method" },
      extra: [I + "pressao-prototipo.webp", I + "pressao-pcb.webp", I + "pressao-curva-app.webp"] }
  },

  /* ───────── SINAIS ───────── */
  {
    id: "braco", tab: "sinais", year: "2023",
    title: { pt: "Braço robótico com luva inercial", en: "IMU-glove robotic arm" },
    tagline: { pt: "Modelo educativo controlado pelos movimentos da mão", en: "Educational arm driven by hand motion" },
    problem: { pt: "Atividade didática da competição HOOK: mostrar a estudantes como sinais do corpo podem controlar um robô.", en: "Teaching activity for the HOOK competition: show students how body signals can control a robot." },
    solution: { pt: "Luva com sensor inercial, sensor flex, goniômetro e botão envia comandos por ESP-NOW a um braço de seis juntas. Os testes avaliaram tempo de resposta, cada atuador e a preensão de objetos.", en: "A glove with IMU, flex sensor, goniometer and button sends commands over ESP-NOW to a six-joint arm. Tests covered response time, each actuator and object grasping." },
    role: { pt: "Coautor", en: "Co-author" },
    team: { pt: "Silva, J. V.; Cunha, H. P. N. F.; Faria, M. J. N.; Pena, N. M. S. P.; Rodrigues, R. N.; Santana Filho, R. S.; Lino, S. O.; Soares, A. B.", en: "Silva, J. V.; Cunha, H. P. N. F.; Faria, M. J. N.; Pena, N. M. S. P.; Rodrigues, R. N.; Santana Filho, R. S.; Lino, S. O.; Soares, A. B." },
    tech: ["ESP32", "Impressão 3D"],
    links: [{ label: { pt: "Artigo · XV SEB 2023", en: "Paper · XV SEB 2023" }, url: "https://doi.org/10.5281/zenodo.10171749" }],
    thumb: { kind: "img", src: I + "braco-foto.webp" },
    stage: { type: "hotspots", src: I + "braco-foto.webp", points: [[.37, .74], [.37, .5], [.89, .44], [.7, .11], [.57, .22], [.35, .26]],
      label: { pt: "Junta", en: "Joint" }, extra: [I + "braco-luva.webp"] }
  },
  {
    id: "emg", tab: "sinais", year: "2025",
    title: { pt: "Eletromiógrafo para ergonomia", en: "EMG system for ergonomics" },
    tagline: { pt: "Postura de estudantes medida pelos músculos multífidos e trapézio", en: "Student posture measured through multifidus and trapezius muscles" },
    problem: { pt: "Cadeiras inadequadas causam dor e fadiga em estudantes, e avaliar a ergonomia de forma objetiva exige medir a atividade muscular.", en: "Poor chairs cause pain and fatigue in students, and assessing ergonomics objectively requires measuring muscle activity." },
    solution: { pt: "Placa própria com amplificador de instrumentação, filtros passa-alta e passa-baixa, ADC e microcontrolador, montada em caixa impressa em 3D e com software que mostra o sinal em tempo real.", en: "Custom board with instrumentation amplifier, high- and low-pass filters, ADC and microcontroller, in a 3D-printed case with software that plots the signal live." },
    role: { pt: "Coautor", en: "Co-author" },
    team: { pt: "Lino, S. O.; Santana Filho, R. S.; Primo, L. M.; Souza, M. E. S.; Soares, A. B.; Oliveira, S. R. J.", en: "Lino, S. O.; Santana Filho, R. S.; Primo, L. M.; Souza, M. E. S.; Soares, A. B.; Oliveira, S. R. J." },
    tech: ["ESP32", "KiCad", "EasyEDA", "Impressão 3D"],
    links: [{ label: { pt: "Artigo · XVI SEB 2025", en: "Paper · XVI SEB 2025" }, url: "https://doi.org/10.5281/zenodo.17364012" }],
    thumb: { kind: "img", src: I + "emg-caixa.webp" },
    stage: { type: "gallery", images: [I + "emg-pcb.webp", I + "emg-caixa.webp"], overlay: "emg" }
  },
  {
    id: "xadrez", tab: "sinais", year: "2025",
    title: { pt: "Relógio digital de xadrez", en: "Digital chess clock" },
    tagline: { pt: "Sistema embarcado recarregável com STM32, display OLED e interrupções", en: "Rechargeable STM32 embedded system with OLED display and interrupts" },
    problem: { pt: "Partidas de xadrez (blitz, rápidas e pensadas) exigem controle preciso de tempo por jogador, com pausa, configuração rápida e autonomia sem tomada.", en: "Chess matches (blitz, rapid and classical) require accurate per-player time control, with pause, quick setup and battery autonomy." },
    solution: { pt: "Firmware em C no STM32F446RE (STM32CubeIDE) com interrupções externas (EXTI) para troca de turno, reset e configuração (3, 5 e 10 min), base de tempo por SysTick, display OLED I2C (SSD1306), telemetria UART, buzzer de fim de tempo e alimentação por bateria LiPo recarregável de 7,4 V.", en: "C firmware on STM32F446RE (STM32CubeIDE) using external interrupts (EXTI) for turn switching, reset and setup (3, 5 and 10 min), SysTick timebase, I2C OLED display (SSD1306), UART telemetry, end-of-time buzzer and rechargeable 7.4 V LiPo battery power." },
    role: { pt: "Coautor — disciplina de Sistemas Embarcados", en: "Co-author — Embedded Systems course" },
    team: { pt: "Lopes, G. A. S.; Ribeiro, I. M. S.; Beirigo, M. A.; Santana Filho, R. S.", en: "Lopes, G. A. S.; Ribeiro, I. M. S.; Beirigo, M. A.; Santana Filho, R. S." },
    tech: ["STM32", "KiCad"],
    links: [],
    thumb: { kind: "img", src: I + "xadrez-pcb.svg" },
    stage: { type: "multi", modes: [
      { label: { pt: "Simulador", en: "Simulator" }, stage: { type: "chess", note: { pt: "Simulação interativa do firmware STM32 · clique em P1/P2 para alternar o turno", en: "Interactive STM32 firmware simulation · click P1/P2 to switch turns" } } },
      { label: { pt: "Placa (KiCad)", en: "PCB (KiCad)" }, stage: { type: "gallery", images: [I + "xadrez-pcb.svg"], contain: true }, note: { pt: "Placa de 2 camadas (FR4 · 61,7 × 58,8 mm) projetada no KiCad 8 · clique para ampliar", en: "2-layer PCB (FR4 · 61.7 × 58.8 mm) designed in KiCad 8 · click to zoom" } }
    ] }
  },
  {
    id: "eeg", tab: "sinais", year: "2026",
    title: { pt: "Análise de EEG (SSVEP)", en: "EEG analysis (SSVEP)" },
    tagline: { pt: "Do sinal bruto às bandas e ao espectro, bloco por bloco", en: "From raw signal to bands and spectrum, block by block" },
    problem: { pt: "Scripts em MATLAB de uma base pública de EEG precisavam virar algo que qualquer colega pudesse rodar no navegador.", en: "MATLAB scripts for a public EEG dataset needed to become something any colleague could run in the browser." },
    solution: { pt: "Notebook em Python no Google Colab que carrega o registro, mostra o sinal, separa as ondas (delta, teta, alfa, beta) por filtragem e calcula a FFT, com cada etapa em um bloco.", en: "Python notebook on Google Colab that loads the recording, plots the signal, splits the waves (delta, theta, alpha, beta) by filtering and computes the FFT, one step per cell." },
    role: { pt: "Autor", en: "Author" },
    team: { pt: "Individual", en: "Individual" },
    tech: ["Python"],
    links: [],
    thumb: { kind: "icon", glyph: "wave" },
    stage: { type: "canvas", anim: "eeg", note: { pt: "Sinal sintético com as mesmas etapas do notebook", en: "Synthetic signal, same steps as the notebook" } }
  },

  /* ───────── APPS ───────── */
  {
    id: "monstrinhos", tab: "apps", year: "2026",
    title: { pt: "Contas dos monstrinhos", en: "Bill monsters widget" },
    tagline: { pt: "Widget de iPhone que fica de mau humor perto do vencimento", en: "iPhone widget that gets grumpy as bills come due" },
    problem: { pt: "Lembretes de conta comuns são fáceis de ignorar, e uma multa por atraso foi o empurrão para algo mais visível.", en: "Plain bill reminders are easy to ignore, and a late fee prompted something more visible." },
    solution: { pt: "Dois personagens, um para as contas do dia 10 e outro para as do dia 23, mudam de humor conforme o prazo encurta. Tocar na conta marca como paga. Arraste o controle para ver.", en: "Two characters, one for bills due on the 10th and one for the 23rd, change mood as the deadline nears. Tapping a bill marks it paid. Drag the slider to see." },
    role: { pt: "Autor", en: "Author" },
    team: { pt: "Individual · imagens geradas com IA a partir de esboços", en: "Individual · AI-generated images from sketches" },
    tech: ["Web"],
    links: [],
    thumb: { kind: "img", src: I + "monstros/D1-forte.webp", contain: true },
    stage: { type: "widget", note: { pt: "Clique no monstrinho para ver a reação · clique no selo para marcar como paga · arraste o dia", en: "Click a monster to see its reaction · click the badge to mark paid · drag the day" } }
  },
  {
    id: "cardapios", tab: "apps", year: "2026",
    title: { pt: "Cardápios digitais", en: "Digital menus" },
    tagline: { pt: "Cardápios interativos para pequenos negócios de comida", en: "Interactive menus for small food businesses" },
    problem: { pt: "Docerias e confeitarias pequenas vendem pelo WhatsApp com fotos soltas e preços desatualizados.", en: "Small bakeries sell over WhatsApp with scattered photos and outdated prices." },
    solution: { pt: "Dois modelos prontos: o simples, que soma o pedido e envia pelo WhatsApp, e o premium, com sacola, busca e painel de pedidos da loja (miniatura abaixo do celular). Fotos padronizadas e carregamento rápido no celular.", en: "Two ready-made templates: the simple one totals the order and sends it via WhatsApp; the premium one adds a bag, search and a store dashboard. Standardized photos, fast on mobile." },
    role: { pt: "Criador — negócio próprio", en: "Founder — own business" },
    team: { pt: "Individual", en: "Individual" },
    tech: ["Web"],
    links: [
      { label: { pt: "Doce Exemplo ao vivo", en: "Doce Exemplo live" }, url: "https://menudigitalbr.github.io/cardapio/" },
      { label: { pt: "Doce Premium ao vivo", en: "Doce Premium live" }, url: "https://menudigitalbr.github.io/cardapio-premium/" }
    ],
    thumb: { kind: "img", src: I + "cardapio-premium-shot.webp" },
    stage: { type: "live", frame: "phone", extra: [I + "cardapio-premium-painel.webp"], variants: [
      { label: "Doce Exemplo", url: "https://menudigitalbr.github.io/cardapio/", shot: I + "cardapio-exemplo-shot.webp" },
      { label: "Doce Premium", url: "https://menudigitalbr.github.io/cardapio-premium/", shot: I + "cardapio-premium-shot.webp" }
    ] }
  },
  {
    id: "compras", tab: "apps", year: "2026",
    title: { pt: "Lista de compras do NTA", en: "NTA lab purchase list" },
    tagline: { pt: "Catálogo interativo de equipamentos para o laboratório", en: "Interactive equipment catalog for the lab" },
    problem: { pt: "O orientador precisava comparar celulares, notebooks e impressoras 3D e montar um orçamento sem planilhas confusas.", en: "The advisor needed to compare phones, laptops and 3D printers and build a budget without messy spreadsheets." },
    solution: { pt: "Página no estilo cardápio: uma categoria por vez, itens recomendados, soma automática e relatório final com links de compra e PDF.", en: "Menu-style page: one category at a time, recommended items, automatic total and a final report with store links and PDF." },
    role: { pt: "Autor", en: "Author" },
    team: { pt: "Núcleo de Tecnologias Assistivas (UFU)", en: "Assistive Technology Center (UFU)" },
    tech: ["Web"],
    links: [{ label: { pt: "Abrir ao vivo", en: "Open live" }, url: "https://nucleo-de-tecnologias-assistivas.github.io/compras/" }],
    thumb: { kind: "img", src: I + "compras-shot.webp" },
    stage: { type: "live", frame: "browser", variants: [
      { label: "NTA", url: "https://nucleo-de-tecnologias-assistivas.github.io/compras/", shot: I + "compras-shot.webp" }
    ] }
  },
  {
    id: "teleconsulta", tab: "apps", year: "2025",
    title: { pt: "Saúde+ · teleconsulta", en: "Saúde+ · teleconsultation" },
    tagline: { pt: "Teleconsultas para um hospital público de grande porte", en: "Teleconsultations for a large public hospital" },
    problem: { pt: "Pacientes de outras cidades do Triângulo Mineiro viajam para consultas que poderiam ser feitas a distância.", en: "Patients from other towns in the region travel for appointments that could happen remotely." },
    solution: { pt: "App com acesso para médicos e pacientes, agenda em tempo real, prontuário, agendamento online e notificações, feito em Flutter com Firebase.", en: "App with doctor and patient access, real-time schedule, records, online booking and notifications, built with Flutter and Firebase." },
    role: { pt: "Coautor", en: "Co-author" },
    team: { pt: "Primo, L. M.; Souza, M. E. S.; Peña, N. M. S.; Santana Filho, R. S.; Patrocinio, A. C.", en: "Primo, L. M.; Souza, M. E. S.; Peña, N. M. S.; Santana Filho, R. S.; Patrocinio, A. C." },
    tech: ["Flutter", "Firebase"],
    links: [{ label: { pt: "Artigo · XVI SEB 2025", en: "Paper · XVI SEB 2025" }, url: "https://doi.org/10.5281/zenodo.17364806" }],
    thumb: { kind: "img", src: I + "tele-login.webp" },
    stage: { type: "devices", items: [
      { frame: "tablet", src: I + "tele-login.webp" }, { frame: "tablet", src: I + "tele-menu.webp" }, { frame: "tablet", src: I + "tele-perfil.webp" }
    ] }
  },
  {
    id: "inspecoes", tab: "apps", year: "2025",
    title: { pt: "Inspeções de equipamentos", en: "Medical equipment inspections" },
    tagline: { pt: "QR Code, rondas e assinatura digital no hospital", en: "QR codes, rounds and digital sign-off at the hospital" },
    problem: { pt: "Um hospital universitário que atende cerca de 3 milhões de pessoas registrava em papel as inspeções de equipamentos críticos.", en: "A university hospital serving about 3 million people logged critical-equipment inspections on paper." },
    solution: { pt: "App móvel em que o técnico identifica o equipamento pelo QR Code, registra a inspeção na hora e assina. Os dados vão para um banco e geram relatórios mensais.", en: "Mobile app where the technician scans the equipment's QR code, logs the inspection on the spot and signs. Data goes to a database and feeds monthly reports." },
    role: { pt: "Coautor", en: "Co-author" },
    team: { pt: "Primo, L. M.; Santana Filho, R. S.; Lino, S. O.; Rodrigues, R. N.; Novais, J. V. C.; Milagre, S. T.", en: "Primo, L. M.; Santana Filho, R. S.; Lino, S. O.; Rodrigues, R. N.; Novais, J. V. C.; Milagre, S. T." },
    tech: ["Flutter"],
    links: [{ label: { pt: "Artigo · XVI SEB 2025", en: "Paper · XVI SEB 2025" }, url: "https://doi.org/10.5281/zenodo.17381854" }],
    thumb: { kind: "img", src: I + "insp-login.webp" },
    stage: { type: "devices", items: [
      { frame: "phone", src: I + "insp-login.webp", bare: true }, { frame: "phone", src: I + "insp-assinatura.webp", bare: true }, { frame: "tablet", src: I + "insp-rondas.webp" }
    ] }
  },

  /* ───────── HARDWARE ───────── */
  {
    id: "deck", tab: "hardware", year: "2026",
    title: { pt: "Deck externo 3D (13 × 10 m)", en: "3D outdoor deck (13 × 10 m)" },
    tagline: { pt: "Modelagem estrutural e animação interativa da montagem em 215 peças", en: "Structural modeling and interactive 215-part assembly animation" },
    problem: { pt: "Estruturas externas em madeira são difíceis de visualizar antes da obra — desde as estacas enterradas até a ordem de montagem e o encaixe no terreno.", en: "Outdoor wooden structures are hard to visualize before construction — from buried foundation piles to assembly order and how the deck fits on site." },
    solution: { pt: "Modelagem das peças individuais (28 estacas, quadro de base, estrutura, 185 tábuas e corrimão) integrada a uma página 3D interativa com linha do tempo passo a passo, vista explodida, múltiplas câmeras e visualização no cenário do lago com rampa e píer.", en: "Individual part modeling (28 piles, base frame, structure, 185 planks and railings) paired with an interactive 3D web viewer featuring a step-by-step timeline, exploded view, multiple cameras and an on-site lake preview with ramp and pier." },
    role: { pt: "Autor — modelagem e visualização 3D", en: "Author — 3D modeling and visualization" },
    team: { pt: "Individual", en: "Individual" },
    tech: ["Blender", "Fusion 360", "Web"],
    links: [{ label: { pt: "Abrir simulação 3D ao vivo", en: "Open live 3D simulation" }, url: "https://renagod.github.io/deck/" }],
    thumb: { kind: "img", src: I + "deck-shot.webp" },
    stage: { type: "live", frame: "browser", variants: [
      { label: "Deck 3D", url: "https://renagod.github.io/deck/", shot: I + "deck-shot.webp" }
    ] }
  },
  {
    id: "pcb-pressao", alias: "pressao", tab: "hardware", year: "2024",
    title: { pt: "Placa do medidor de pressão", en: "BP monitor board" },
    tagline: { pt: "ESP32, ponte H, amplificador INA114 e conectores", en: "ESP32, H-bridge, INA114 amplifier and connectors" },
    problem: { pt: "O protótipo em protoboard era frágil demais para ir a campo.", en: "The breadboard prototype was too fragile for field use." },
    solution: { pt: "Placa dedicada que junta condicionamento do sensor, acionamento da bomba e da válvula e o microcontrolador, montada em caixa impressa em 3D.", en: "Dedicated board combining sensor conditioning, pump and valve drive and the microcontroller, housed in a 3D-printed case." },
    role: { pt: "Coautor", en: "Co-author" },
    team: { pt: "Primo, L. M.; Rodrigues, R. N.; Santana Filho, R. S.", en: "Primo, L. M.; Rodrigues, R. N.; Santana Filho, R. S." },
    tech: ["ESP32", "KiCad", "EasyEDA", "Impressão 3D"],
    links: [{ label: { pt: "Ver projeto completo", en: "See full project" }, url: "#pressao" }],
    thumb: { kind: "img", src: I + "pressao-pcb.webp" },
    stage: { type: "compare", a: { src: I + "pressao-pcb.webp", cap: { pt: "Placa (render)", en: "Board (render)" } }, b: { src: I + "pressao-prototipo.webp", cap: { pt: "Montado", en: "Assembled" } }, extra: [I + "pressao-esquematico.webp", I + "pressao-caixa.webp"] }
  },
  {
    id: "pcb-emg", alias: "emg", tab: "hardware", year: "2025",
    title: { pt: "Placa do eletromiógrafo", en: "EMG board" },
    tagline: { pt: "Cadeia analógica completa até o ESP32", en: "Full analog chain up to the ESP32" },
    problem: { pt: "Sinais de EMG têm poucos microvolts e se misturam facilmente com ruído.", en: "EMG signals are only microvolts and easily buried in noise." },
    solution: { pt: "Amplificador de instrumentação, filtros passa-alta e passa-baixa e o ESP32 na mesma placa.", en: "Instrumentation amplifier, high- and low-pass filters and the ESP32 on one board." },
    role: { pt: "Coautor", en: "Co-author" },
    team: { pt: "Lino, S. O.; Santana Filho, R. S.; Primo, L. M.; Souza, M. E. S.", en: "Lino, S. O.; Santana Filho, R. S.; Primo, L. M.; Souza, M. E. S." },
    tech: ["ESP32", "KiCad", "EasyEDA"],
    links: [{ label: { pt: "Ver projeto completo", en: "See full project" }, url: "#emg" }],
    thumb: { kind: "img", src: I + "emg-pcb.webp" },
    stage: { type: "gallery", images: [I + "emg-pcb.webp"], contain: true }
  },
  {
    id: "cad-mouse", alias: "mouse", tab: "hardware", year: "2022",
    title: { pt: "Mecânica do mouse adaptado", en: "Adapted mouse mechanics" },
    tagline: { pt: "Caixa, roletes e botões pensados para impressão 3D", en: "Case, rollers and buttons designed for 3D printing" },
    problem: { pt: "O mouse precisava aguentar uso com cotovelo e pés e ainda ser barato de reproduzir.", en: "The mouse had to withstand use with elbows and feet and still be cheap to reproduce." },
    solution: { pt: "Peças modeladas para imprimir sem suporte, com encaixes para os roletes e espaço para a eletrônica.", en: "Parts modeled to print without supports, with seats for the rollers and room for the electronics." },
    role: { pt: "Coautor", en: "Co-author" },
    team: { pt: "Novais, J. V. C.; Santana Filho, R. S.; Lino, S. O.; Souza, T. B. C.", en: "Novais, J. V. C.; Santana Filho, R. S.; Lino, S. O.; Souza, T. B. C." },
    tech: ["Impressão 3D"],
    links: [{ label: { pt: "Ver projeto completo", en: "See full project" }, url: "#mouse" }],
    thumb: { kind: "img", src: I + "mouse-cad-1.webp", contain: true },
    stage: { type: "gallery", images: [I + "mouse-cad-1.webp", I + "mouse-cad-2.webp"], contain: true, spin: true }
  },

  /* ───────── PESQUISA ───────── */
  {
    id: "evasao", tab: "pesquisa", year: "2023",
    title: { pt: "Evasão na Engenharia Biomédica", en: "Dropout in Biomedical Engineering" },
    tagline: { pt: "Por que alunos deixaram o curso na UFU entre 2006 e 2022", en: "Why students left the program at UFU, 2006–2022" },
    problem: { pt: "O curso perdia alunos sem que se soubesse bem por quê.", en: "The program kept losing students without a clear picture of why." },
    solution: { pt: "Questionário aplicado a ex-alunos, a partir de uma base de 363 evadidos elegíveis, cruzando fatores individuais, internos e externos à universidade.", en: "Survey of former students, drawn from 363 eligible dropouts, crossing individual, internal and external factors." },
    role: { pt: "Primeiro autor", en: "First author" },
    team: { pt: "Santana Filho, R. S. e mais 11 autores (PET Eng. Biomédica)", en: "Santana Filho, R. S. and 11 co-authors (PET Biomedical Eng.)" },
    tech: ["R", "LaTeX"],
    links: [{ label: { pt: "Artigo · XV SEB 2023", en: "Paper · XV SEB 2023" }, url: "https://doi.org/10.5281/zenodo.10140005" }],
    thumb: { kind: "icon", glyph: "bars" },
    stage: { type: "canvas", anim: "evasao", note: { pt: "% dos respondentes que marcaram cada fator", en: "% of respondents who marked each factor" } }
  },
  {
    id: "publicacoes", tab: "pesquisa", year: "2022–25",
    title: { pt: "Publicações", en: "Publications" },
    tagline: { pt: "Capítulo na Springer e nove artigos completos", en: "One Springer chapter and nine full papers" },
    problem: { pt: "", en: "" },
    solution: { pt: "Produção da graduação e do PET, quase toda em equipe, apresentada nos Simpósios de Engenharia Biomédica da UFU e publicada na Springer.", en: "Undergraduate and PET work, mostly in teams, presented at UFU's Biomedical Engineering Symposia and published by Springer." },
    role: { pt: "Autor e coautor", en: "Author and co-author" },
    team: { pt: "Ver lista", en: "See list" },
    tech: ["LaTeX"],
    links: [{ label: { pt: "Currículo Lattes", en: "Lattes CV" }, url: "https://busca-cv-lattes.cnpq.br/curriculo/0408104432461045" }],
    thumb: { kind: "icon", glyph: "book" },
    stage: { type: "pubs" }
  }
];

window.PUBS = [
  { y: 2025, v: "Springer · IFMBE Proceedings", t: "Prototype of a Low-Cost Electronic Cane Aimed at Visually Impaired or Deafblind People", u: "https://doi.org/10.1007/978-3-031-93646-3_26", p: "bengala" },
  { y: 2025, v: "XVI SEB", t: "Projeto de um Dispositivo Oscilométrico com Monitoramento Remoto de Pressão Arterial", u: "https://doi.org/10.5281/zenodo.17364684", p: "pressao" },
  { y: 2025, v: "XVI SEB", t: "Desenvolvimento de um sistema de eletromiografia para análise da ergonomia postural de estudantes", u: "https://doi.org/10.5281/zenodo.17364012", p: "emg" },
  { y: 2025, v: "XVI SEB", t: "Proposal of a telehealth system for a large-scale public hospital in Minas Gerais", u: "https://doi.org/10.5281/zenodo.17364806", p: "teleconsulta" },
  { y: 2025, v: "XVI SEB", t: "Aplicativo para Sistema de Inspeções de Equipamentos Médicos em Hospital Público de Grande Porte", u: "https://doi.org/10.5281/zenodo.17381854", p: "inspecoes" },
  { y: 2025, v: "XVI SEB", t: "Análise da gestão de resíduos no setor de hemodiálise de um hospital público", u: "https://doi.org/10.5281/zenodo.17386045" },
  { y: 2025, v: "XVI SEB", t: "Eficácia de Canabidiol em conjunto com Clobazam no tratamento de epilepsia refratária", u: "https://doi.org/10.5281/zenodo.17364546" },
  { y: 2023, v: "XV SEB", t: "Desenvolvimento de um braço robótico controlado por sensores inerciais para aplicações educacionais", u: "https://doi.org/10.5281/zenodo.10171749", p: "braco" },
  { y: 2023, v: "XV SEB", t: "Panorama sobre evasão do curso de Engenharia Biomédica na Universidade Federal de Uberlândia", u: "https://doi.org/10.5281/zenodo.10140005", p: "evasao" },
  { y: 2022, v: "XIV SEB", t: "Construção de mouse adaptado para usuários com deficiência motora", u: "https://doi.org/10.5281/zenodo.7492344", p: "mouse" }
];
