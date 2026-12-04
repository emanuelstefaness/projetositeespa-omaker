/* Conteúdo das áreas do Espaço Maker: alimenta os cards da hélice e o "caderno" (jornal) de cada área.
   Tudo o que aparece na tela sai daqui; para trocar texto ou imagem, mude só este arquivo.

   status:
   - 'publicado'  : o que está no caderno vem de notícias publicadas pelo CTP (fontes em `sources`).
   - 'provisório' : textos que descrevem o serviço, sem casos, clientes nem números; validar com a equipe do
                    Espaço Maker. O caderno mostra o aviso `note`.
   Imagens: todas são ilustrações técnicas provisórias (work/case-art no site). Trocar por fotos oficiais do CTP.
   headline (negrito, curta) + lede (linha leve) formam a manchete; topic aparece no subtítulo do caderno.
   No caderno, a imagem do meio é a do story (ou a 1ª da galeria, se não houver story).
   gallery: { image, caption } mostra uma imagem; { pending } mostra um quadro vazio "a receber" com a descrição
   da foto que deve entrar ali (não repetimos a ilustração do topo só para preencher).
   Áreas de saúde: nunca usar fotos ou nomes de pacientes; só os modelos 3D. */

/** O único canal de contato configurado. Trocar por WhatsApp ou e-mail da equipe quando houver. */
export const CONTACT = { href: 'https://odoo.ctp.org.br/contactus', label: 'Converse com o Espaço Maker', channel: 'Página de contato do Cilla Tech Park' };

const NEWS = {
  cranio: 'https://odoo.ctp.org.br/blog/noticias-2/espaco-maker-do-ctp-e-hospital-sao-vicente-de-paulo-fazem-parceria-para-realizar-cirurgias-oncologicas-9',
  punho: 'https://odoo.ctp.org.br/blog/noticias-2/visita-do-cilla-tech-park-a-clinica-escola-da-unicentro-resulta-em-producao-de-maquete-3d-para-cirurgia-em-menos-de-5h-13',
  rover: 'https://odoo.ctp.org.br/blog/noticias-2/equipe-do-espaco-maker-do-ctp-entrega-rover-tecnologico-de-analise-de-soja-para-pesquisadores-da-fapa-agraria-5'
};
const PROVISORIO = 'Conteúdo provisório: descreve o serviço, sem casos publicados. Imagens ilustrativas.';

export const AREAS = [
 { id: 'fabricacao-digital', title: 'Fabricação Digital', sub: 'Da ideia ao protótipo físico', category: 'ÁREA 01', card: '/areas/area-01.webp', status: 'provisório', note: PROVISORIO,
   topic: 'Impressão 3D', headline: 'Da ideia à peça.', lede: 'Do teste ao real.',
   dek: 'Modelagem e impressão 3D para transformar uma ideia, um desenho ou uma medida em peça, protótipo ou maquete.',
   hero: { caption: 'Maquete de edificação sendo impressa em camadas. Ilustração técnica provisória.' },
   develop: [
     ['Modelagem 3D', 'O objeto é desenhado no computador a partir de um croqui, de medidas ou de uma peça existente.'],
     ['Protótipos', 'Versões físicas para testar tamanho, encaixe e uso antes de produzir.'],
     ['Maquetes em escala', 'Edificações e produtos reduzidos para estudar volumes e apresentar o projeto.'],
     ['Peças sob medida', 'Suportes, adaptações e componentes únicos, feitos para um uso específico.']],
   story: { title: 'A obra antes da obra', text: 'Maquetes de edificações impressas a partir do projeto de engenharia ou de arquitetura ajudam a estudar volumes e acessos e a discutir soluções com a equipe antes de construir.', image: '/cases/case-04.webp', caption: 'Estudo de maquete isométrica. Ilustração provisória.' },
   process: [
     ['Referência', 'Você traz a ideia, o desenho ou a peça que serve de ponto de partida.'],
     ['Modelo digital', 'O objeto ganha forma em 3D e é ajustado com você.'],
     ['Fabricação', 'A impressão constrói a peça camada por camada.'],
     ['Prova', 'Medidas e encaixes são conferidos na peça real.']],
   gallery: [{ pending: 'Impressora 3D construindo uma peça, camada por camada.' }, { pending: 'Peças e maquetes antes e depois do acabamento.' }],
   ask: 'Uma peça, um protótipo ou uma maquete?' },

 { id: 'agrotech', title: 'AgroTech', sub: 'Robótica e visão computacional no campo', category: 'ÁREA 02', card: '/areas/area-02.webp', status: 'publicado', sources: [NEWS.rover],
   topic: 'Robótica de campo', headline: 'Um robô na lavoura de soja.', lede: 'Contando plântulas com IA.',
   dek: 'Equipamentos sob encomenda para a pesquisa agrícola, unindo peças impressas em 3D, eletrônica embarcada e visão computacional.',
   hero: { caption: 'Rover desenvolvido para pesquisadores da FAPA/Agrária. Ilustração técnica.' },
   develop: [
     ['Robótica de campo', 'Veículos e dispositivos pensados para a rotina da lavoura e da pesquisa.'],
     ['Visão computacional', 'Modelos de inteligência artificial que reconhecem plantas em imagens de câmera.'],
     ['Peças impressas', 'Chassi e suportes fabricados em 3D para o equipamento.'],
     ['Registro do software', 'O NIT do Cilla Tech Park registrou no INPI o software do Rover.']],
   story: { title: 'O Rover da soja', text: 'Feito sob encomenda para pesquisadores da FAPA/Agrária, o Rover tem chassi com peças impressas em 3D e uma placa Raspberry que roda um modelo de inteligência artificial treinado para reconhecer plântulas de soja. Segundo o pesquisador, a mesma contagem feita à mão exigiria cerca de 20 pessoas por três dias.', image: '/cases/case-03.webp', caption: 'Câmera e IA embarcadas no chassi. Ilustração técnica.',
     stats: [['97,5%', 'de precisão na contagem'], ['20 × 3', 'pessoas × dias na contagem manual'], ['INPI', 'software registrado']] },
   process: [
     ['A pergunta da pesquisa', 'Os pesquisadores precisavam contar plântulas sem depender da contagem manual.'],
     ['Equipamento', 'Chassi com peças impressas em 3D e computador embarcado.'],
     ['Treinamento', 'O modelo aprendeu a reconhecer as plântulas nas imagens da câmera.'],
     ['Entrega e registro', 'O Rover foi entregue aos pesquisadores e o software registrado no INPI.']],
   gallery: [{ pending: 'O Rover no campo de soja, durante a contagem.' }, { pending: 'Bancada de montagem: chassi, câmera e placa.' }],
   ask: 'Um problema no campo que dá para medir, contar ou automatizar?' },

 { id: 'solucoes-digitais', title: 'Soluções Digitais', sub: 'Sistemas web e aplicativos sob medida', category: 'ÁREA 03', card: '/areas/area-03.webp', status: 'provisório', note: PROVISORIO,
   topic: 'Sistemas e aplicativos', headline: 'Do processo ao sistema.', lede: 'Feito para quem usa.',
   dek: 'Sistemas web, painéis e aplicativos feitos para o processo real de quem vai usar.',
   hero: { caption: 'Painel de gestão ligado ao mapa de unidades de um edifício. Ilustração provisória.' },
   develop: [
     ['Sistemas web', 'Ferramentas internas que seguem o fluxo da empresa, não o contrário.'],
     ['Painéis e relatórios', 'Os números do negócio atualizados e reunidos num lugar só.'],
     ['Aplicativos', 'Para equipes em campo e para o público atendido.'],
     ['Integrações', 'Sistemas que trocam dados entre si, sem retrabalho.']],
   story: { title: 'Exemplo: gestão imobiliária', text: 'Um sistema para imobiliárias e empreendimentos reúne o mapa de unidades por andar, a situação de cada sala, negociações, contratos e relatórios de ocupação e receita, com permissões por cargo.', image: '/cases/case-05.webp', caption: 'Mapa de unidades por andar. Ilustração provisória.' },
   process: [
     ['Mapa do processo', 'Entender como o trabalho é feito hoje e onde ele trava.'],
     ['Telas navegáveis', 'Validar o fluxo com quem vai usar, antes de programar.'],
     ['Entregas por etapa', 'Partes do sistema testadas aos poucos.'],
     ['Implantação', 'O sistema em uso, ajustado a partir do retorno da equipe.']],
   gallery: [{ pending: 'Telas do sistema em uso pela equipe.' }, { pending: 'Sessão de validação do fluxo com os usuários.' }],
   ask: 'Um processo que hoje vive em planilhas e mensagens?' },

 { id: 'saude', title: 'Tecnologia para Saúde', sub: 'Modelos 3D para planejar cirurgias', category: 'ÁREA 04', card: '/areas/area-04.webp', status: 'publicado', sources: [NEWS.cranio, NEWS.punho],
   topic: 'Modelos anatômicos', headline: 'O caso nas mãos.', lede: 'Antes da cirurgia.',
   dek: 'Modelos anatômicos impressos em 3D a partir de exames de imagem, para estudar e simular o procedimento antes da operação.',
   hero: { caption: 'Modelo de crânio para planejamento cirúrgico. Ilustração técnica; nenhum dado de paciente é exibido.' },
   develop: [
     ['Modelos a partir de exames', 'Tomografias viram modelos 3D da anatomia do paciente.'],
     ['Simulação do procedimento', 'A equipe do Hospital São Vicente de Paulo simulou no modelo a retirada de um tumor.'],
     ['Resposta rápida', 'O modelo de uma fratura de punho ficou pronto em menos de 5 horas.'],
     ['Atendimento pelo SUS', 'Oito pacientes do SUS atendidos com modelos impressos até novembro de 2025.']],
   story: { title: 'Planejar antes de operar', text: 'A partir de duas tomografias, o Espaço Maker modelou e imprimiu o crânio de uma paciente do SUS com sarcoma de palato. A equipe simulou a retirada do tumor no modelo antes da operação, que ficou cerca de 1h30 mais curta.', image: '/cases/case-01.webp', caption: 'Área do tumor marcada no modelo. Ilustração técnica.',
     stats: [['1h30', 'a menos de cirurgia'], ['8', 'pacientes do SUS até nov/2025'], ['< 5 h', 'do exame à maquete do punho']] },
   process: [
     ['Exames de imagem', 'A equipe médica envia as tomografias do caso.'],
     ['Reconstrução 3D', 'A anatomia é reconstruída no computador a partir dos exames.'],
     ['Impressão', 'O modelo é impresso em escala real.'],
     ['Planejamento', 'A equipe estuda e simula o procedimento no modelo.']],
   gallery: [{ image: '/cases/case-02.webp', caption: 'Fratura do rádio distal: modelo feito em menos de 5 h. Ilustração técnica.' }, { pending: 'Modelo impresso nas mãos da equipe, sem identificar o paciente.' }],
   ask: 'Um caso clínico que ficaria mais claro com um modelo nas mãos?' },

 { id: 'assistiva-animal', title: 'Tecnologia Assistiva Animal', sub: 'Próteses e órteses impressas em 3D', category: 'ÁREA 05', card: '/areas/area-05.webp', status: 'provisório', note: PROVISORIO,
   topic: 'Próteses e órteses', headline: 'Apoio sob medida.', lede: 'Próteses para animais.',
   dek: 'Próteses e órteses impressas em 3D para animais, pensadas junto com o médico-veterinário que acompanha o caso.',
   hero: { caption: 'Prótese de membro anterior com encaixe impresso. Ilustração provisória.' },
   develop: [
     ['Próteses', 'Peças que substituem parte de um membro e devolvem o apoio.'],
     ['Órteses', 'Suportes que estabilizam ou corrigem a posição de um membro.'],
     ['Encaixe sob medida', 'A peça parte das medidas do próprio animal.'],
     ['Novas versões', 'A peça pode ser refeita conforme o animal se adapta.']],
   process: [
     ['Avaliação veterinária', 'O caso começa com o médico-veterinário responsável.'],
     ['Medidas', 'O membro é medido para o encaixe.'],
     ['Modelo e impressão', 'A peça é desenhada e impressa em 3D.'],
     ['Prova e ajuste', 'O encaixe é testado e ajustado no animal.']],
   gallery: [{ pending: 'Prova do encaixe no animal, com o veterinário.' }, { pending: 'Peças impressas em diferentes versões.' }],
   ask: 'Um animal que precisa de uma peça feita para ele?' },

 { id: 'educacao-maker', title: 'Educação Maker', sub: 'Aprender fazendo: robótica e programação', category: 'ÁREA 06', card: '/areas/area-06.webp', status: 'provisório', note: PROVISORIO,
   topic: 'Robótica e programação', headline: 'Montar, programar, testar.', lede: 'E começar de novo.',
   dek: 'Oficinas e formações em pensamento computacional, robótica e fabricação digital para estudantes e professores.',
   hero: { caption: 'Placa programável, robô e blocos de código. Ilustração provisória.' },
   develop: [
     ['Oficinas', 'Robótica, programação e fabricação digital com a mão na massa.'],
     ['Formação de professores', 'Atividades para levar à sala de aula.'],
     ['Pensamento computacional', 'Resolver problemas em passos, antes mesmo do computador.'],
     ['Projetos com escolas', 'Desafios que terminam em um protótipo.']],
   process: [
     ['Desafio', 'A turma recebe um problema para resolver.'],
     ['Montagem', 'Peças, sensores e placas viram um protótipo.'],
     ['Programação', 'Blocos de código dizem ao protótipo o que fazer.'],
     ['Teste', 'O que não funcionou volta para a bancada.']],
   gallery: [{ pending: 'Turma montando e programando os protótipos.' }, { pending: 'Apresentação dos projetos ao fim da oficina.' }],
   ask: 'Uma oficina para a sua escola ou turma?' }
];
