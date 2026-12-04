/* Áreas do Espaço Maker do Cilla Tech Park: os cards da hélice e as páginas /areas/<id>.
   Os cases de saúde e do Rover vêm de notícias publicadas pelo CTP (fontes no README). Os demais textos descrevem
   serviços, sem números nem clientes: validar com a equipe do Espaço Maker antes de publicar.
   Imagens: ilustrações técnicas geradas em work/case-art. Trocar por fotos oficiais quando o CTP enviar. */
export type Stat={value:string;label:string};
export type AreaCase={title:string;text:string;image:string;stats?:Stat[];illustrative?:boolean};
export type Area={id:string;title:string;sub:string;category:string;image:string;description:string;services:[string,string][];cases:AreaCase[]};

/** Para onde leva o "Falar com o Espaço Maker". Página de contato do site do CTP; trocar por WhatsApp ou e-mail da equipe quando houver. */
export const CONTACT_URL='https://odoo.ctp.org.br/contactus';

/** As mesmas quatro etapas em todas as áreas. */
export const PROCESS:[string,string][]=[
 ['Conversa','Entendemos o problema e o que precisa existir no fim.'],
 ['Projeto','Desenho, modelagem ou arquitetura do sistema, validados com você.'],
 ['Protótipo','Fabricação ou desenvolvimento, com testes a cada versão.'],
 ['Entrega','A peça, o equipamento ou o sistema em uso, com acompanhamento.'],
];

export const AREAS:Area[]=[
 {id:'fabricacao-digital',title:'Fabricação Digital',sub:'Da ideia ao protótipo físico',category:'ÁREA 01',image:'/areas/area-01.webp',
  description:'Modelagem e impressão 3D para transformar projetos em peças, protótipos e maquetes que dá para segurar, testar e apresentar.',
  services:[['Modelagem 3D','Do desenho, da medida ou da ideia ao arquivo pronto para fabricar.'],['Impressão 3D','Peças funcionais, protótipos e pequenas séries.'],['Maquetes em escala','Edificações e produtos para estudar, apresentar e vender.'],['Prototipagem rápida','Versões testáveis para validar antes de investir na produção.']],
  cases:[{title:'A obra antes da obra',image:'/cases/case-04.webp',text:'Maquetes físicas de edificações impressas em 3D a partir do projeto de engenharia ou de arquitetura. Servem para estudar volumes e acessos, apresentar a obra a clientes e investidores e discutir soluções com a equipe antes de construir.'}]},
 {id:'agrotech',title:'AgroTech',sub:'Robótica e visão computacional no campo',category:'ÁREA 02',image:'/areas/area-02.webp',
  description:'Equipamentos e software sob encomenda para a pesquisa e a produção agrícola, do chassi impresso em 3D ao modelo de inteligência artificial.',
  services:[['Robótica de campo','Veículos e dispositivos feitos para a rotina da lavoura e da pesquisa.'],['Visão computacional','Modelos que reconhecem plantas, falhas e padrões em imagens.'],['Peças sob medida','Suportes, carcaças e adaptações impressas em 3D.'],['Software e dados','Do sensor ao relatório que a equipe usa.']],
  cases:[{title:'Um robô no campo de soja',image:'/cases/case-03.webp',text:'Rover feito sob encomenda para pesquisadores da FAPA/Agrária contarem plântulas de soja no campo. O chassi tem peças impressas em 3D e uma placa Raspberry roda um modelo de inteligência artificial treinado para reconhecer as plântulas. Segundo o pesquisador, a contagem manual exigiria cerca de 20 pessoas por três dias. O software foi registrado no INPI pelo NIT do Cilla Tech Park.',
   stats:[{value:'97,5%',label:'de precisão na contagem'},{value:'20 × 3',label:'pessoas × dias na contagem manual'},{value:'INPI',label:'software registrado'}]}]},
 {id:'solucoes-digitais',title:'Soluções Digitais',sub:'Sistemas web e aplicativos sob medida',category:'ÁREA 03',image:'/areas/area-03.webp',
  description:'Sistemas web, painéis e aplicativos desenhados para o processo de cada cliente.',
  services:[['Sistemas web','Ferramentas internas que seguem o processo da empresa.'],['Painéis e relatórios','Os números do negócio atualizados, num lugar só.'],['Aplicativos','Para equipes em campo e para os clientes.'],['Integrações','Sistemas que conversam entre si, sem retrabalho.']],
  cases:[{title:'Gestão imobiliária sob medida',image:'/cases/case-05.webp',text:'Sistema web para imobiliárias e empreendimentos: mapa de unidades por andar, situação de cada sala em tempo real, negociações, contratos e relatórios de ocupação e receita, com permissões por cargo.'}]},
 {id:'saude',title:'Tecnologia para Saúde',sub:'Modelos 3D para planejar cirurgias',category:'ÁREA 04',image:'/areas/area-04.webp',
  description:'Modelos anatômicos impressos em 3D a partir de exames de imagem, para a equipe médica estudar e simular o procedimento antes da cirurgia.',
  services:[['Modelos a partir de exames','Tomografias viram modelos 3D fiéis à anatomia do paciente.'],['Impressão em escala real','A equipe segura, mede e simula o procedimento.'],['Planejamento cirúrgico','Menos surpresas na sala de cirurgia.'],['Agilidade','Do exame ao modelo em poucas horas, quando o caso pede.']],
  cases:[{title:'Planejar antes de operar',image:'/cases/case-01.webp',text:'A partir de duas tomografias, o Espaço Maker modelou e imprimiu em 3D o crânio de uma paciente do SUS com sarcoma de palato. A equipe do Hospital São Vicente de Paulo simulou a retirada do tumor no modelo antes da operação.',
    stats:[{value:'1h30',label:'a menos de cirurgia'},{value:'8',label:'pacientes do SUS atendidos até nov/2025'}]},
   {title:'Do exame à maquete em 5 h',image:'/cases/case-02.webp',text:'Depois de uma visita à Clínica Escola da Unicentro, o Espaço Maker transformou os exames de uma fratura complexa de punho em uma maquete 3D para o planejamento da cirurgia.',
    stats:[{value:'< 5 h',label:'do exame à maquete'},{value:'9º',label:'paciente atendido com a tecnologia'}]}]},
 {id:'assistiva-animal',title:'Tecnologia Assistiva Animal',sub:'Próteses e órteses impressas em 3D',category:'ÁREA 05',image:'/areas/area-05.webp',
  description:'Próteses e órteses sob medida para animais, modeladas a partir das medidas do membro e impressas em 3D, pensadas junto com o médico-veterinário responsável.',
  services:[['Avaliação com o veterinário','A peça é pensada junto com quem acompanha o animal.'],['Medidas do membro','O encaixe parte das medidas do próprio animal.'],['Próteses e órteses','Impressas em 3D, leves e ajustáveis.'],['Ajustes','Novas versões conforme o animal se adapta.']],
  cases:[{title:'Prótese de membro anterior',image:'/cases/case-06.webp',illustrative:true,text:'Encaixe impresso em 3D sob medida e lâmina flexível para devolver o apoio do membro.'}]},
 {id:'educacao-maker',title:'Educação Maker',sub:'Aprender fazendo: robótica e programação',category:'ÁREA 06',image:'/areas/area-06.webp',
  description:'Oficinas e formações em pensamento computacional, robótica e fabricação digital para estudantes e professores.',
  services:[['Oficinas','Robótica, programação e fabricação digital, com a mão na massa.'],['Formação de professores','Atividades prontas para levar à sala de aula.'],['Pensamento computacional','Resolver problemas em passos, antes mesmo do computador.'],['Projetos com escolas','Desafios que terminam em um protótipo de verdade.']],
  cases:[{title:'Oficina de robótica e programação',image:'/cases/case-07.webp',illustrative:true,text:'Placas programáveis, robôs e programação em blocos: os participantes montam, programam e testam o próprio projeto.'}]},
];

/** Caminho da página da área, mantendo a query (?debug=1, ?fps…). */
export const areaPath=(id:string)=>`/areas/${id}${location.search}`;
/** Área da URL atual, se houver. */
export const areaFromPath=(path=location.pathname)=>{const m=path.match(/^\/areas\/([^/]+)\/?$/);return m?AREAS.find(a=>a.id===m[1])??null:null;};
