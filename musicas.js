"use strict";
const HOST="https://assets.churchofjesuschrist.org/";
const HYMNS="https://www.churchofjesuschrist.org/media/music/songs/";
const SONGS=[
{id:"emanuel",number:"01",title:"Ó, vem; ó, vem, Emanuel",group:"Homens",topic:"Esperanças · Isaías 9:6",pdf:HOST+"4u/w4/4uw40c0zch0obygt9c3shtvqogd4mld0cxgc9x9z/o_come_o_come_emmanuel.pdf",official:HYMNS+"o-come-o-come-emmanuel?lang=por",score:"emanuel",tracks:[["Áudio do hinário",HOST+"29tyz3998gemzx8twvtbx4eibni4a31pc295njqr-256k-pt.mp3","emanuel"]]},
{id:"maria",number:"02",title:"Maria, Tu Sabias?",group:"Moças",topic:"Planos · Lucas 1:38",pending:"A partitura e o áudio deste arranjo serão adicionados depois."},
{id:"noite-feliz",number:"03",title:"Noite Feliz",group:"Coral",topic:"Lar · Lucas 2:7",note:"1ª estrofe: mulheres em uníssono. 2ª: homens em uníssono. Na 3ª, ensaie também a segunda voz.",pdf:HOST+"2d/26/2d26f569efb63a8d4b730b4a3997d534240d3c2c/silent_night.pdf",official:HYMNS+"silent-night?lang=por",score:"noite",tracks:[["Música inteira · acompanhamento do hinário",HOST+"1a/a2/1aa2d5a7fc8099464d49c929df721a76383e2c9e/silent_night.mp3","noite"],["3ª estrofe · segunda voz","./noite-feliz-segunda-voz.mp3","segunda"]]},
{id:"menino",number:"04",title:"Quem é o Menino?",group:"Mulheres",topic:"Fé · João 1:14",pdf:HOST+"58/9f/589fedbe0cb311efb8f9eeeeac1e6f4bd4ca924c/what_child_is_this.pdf",official:HYMNS+"what-child-is-this?lang=por",score:"menino",tracks:[["Áudio do hinário",HOST+"5f/04/5f0435e30e8711efbf03eeeeac1e9234e9aa2d23/what_child_is_this.mp3","menino"]]},
{id:"mundo-feliz",number:"05",title:"Mundo Feliz, Nasceu Jesus",group:"Congregação",topic:"Alegria · Lucas 2:10",pdf:HOST+"37/5c/375ce11c345849c9f29a8d816375c3d8e3bac4dd/joy_to_the_world.pdf",official:HYMNS+"joy-to-the-world?lang=por",score:"mundo",tracks:[["Acompanhamento do hinário",HOST+"92/27/9227ffde74bc1434a581c7dba53d81a7547aac93/joy_to_the_world.mp3","mundo"]]},
{id:"estrela",number:"06",title:"A Estrela Ainda Vai Iluminar",group:"Coral",topic:"Caminho · João 8:12",note:"Mulheres no início; todos juntos na entrada marcada. Use o PDF da cantata que você recebeu.",programNote:"Antes da música: participação especial da Marta (1 min e 30 s).",score:"estrela",tracks:[["Todas as vozes","./estrela-todas.mp3","estrela"],["Soprano","./estrela-soprano.mp3","estrela"],["Contralto","./estrela-contralto.mp3","estrela"],["Voz masculina","./estrela-masculina.mp3","estrela"],["Acompanhamento","./estrela-acomp.mp3","estrela"]]},
{id:"espaco",number:"07",title:"Você Tem Espaço para o Senhor?",group:"Missionários",topic:"Coração · Apocalipse 3:20",youtube:"zheR_sW54Cw",lyrics:`1. Depois de muito viajar, buscaram um lugar pra descansar
Fugir do frio e se abrigar, e com o seu bebê poder ficar
Mas não puderam encontrar nenhum lugar para se hospedar
Porque ninguém os recebeu, Maria num presépio concebeu.

(Refrão)
Mas e você, tem espaço para abrigar o Senhor?
Sim, para Aquele que nos amou e resgatou?
Você é humilde como um pastor, pronto para adorar?
Quer encontrar a luz e então a Jesus, quer abrigar?

2. A estrela veio indicar e o santo nascimento confirmar
Mas só alguns foram pra ver e assim, o Salvador reconhecer
O Rei que veio pra salvar e com poder a todos resgatar
Mas numa noite de Belém, não havia lugar pra Ele ficar.

(Refrão)
Mas e você, tem espaço para abrigar o Senhor?
Sim, para Aquele que nos amou e resgatou?
Você é humilde como um pastor, pronto para adorar?
Quer encontrar a luz e então a Jesus, quer abrigar?

Pode Ele ficar? Você vai deixar... Ele morar?`}
];
const GEOMETRY={
 emanuel:[627,[[109,150,[111,139,258,377,460,581]],[291,149,[91,192,281,393,504,581]],[473,149,[91,209,330,414,497,581]],[654,109,[91,199,282,401,522,580]]]],
 menino:[466,[[68,120,[68,91,203,321,444]],[224,120,[56,166,301,444]],[380,120,[56,214,313,444]],[535,119,[56,186,329,444]],[689,117,[56,146,256,383,444]]]],
 mundo:[600,[[90,153,[121,199,267,338,411,482,550]],[279,150,[100,155,225,337,438,550]],[466,155,[100,194,329,429,550]],[653,155,[100,194,299,403,493,548]]]],
 noite:[600,[[90,153,[122,265,417,551]],[272,153,[106,223,399,551]],[454,153,[106,258,397,551]],[638,154,[106,218,427,550]]]]
};
const TIMINGS={
 emanuel:{verse:[14.4,58.18,101.96,145.74,190.5],beats:[1,...Array(18).fill(4),3]},
 menino:{verse:[13.1,58.12,103.14,148.9],beats:[.5,...Array(15).fill(3),2.5]},
 mundo:{verse:[10.25,40.13,70.01,99.89,130.8],beats:Array(20).fill(2)},
 noite:{verse:[13.9,70.4,126.9,183],beats:Array(12).fill(6)},
 segunda:{verse:[4.85,54.5],beats:Array(12).fill(6),number:3}
};
const ESTRELA=[[4.54,1,0.1282,0.3551,0.1986,0.4047],[8.64,1,0.3551,0.5343,0.1986,0.4047],[12.72,1,0.5343,0.7433,0.1986,0.4047],[16.8,1,0.7433,0.94,0.1986,0.4047],[20.86,1,0.1165,0.4317,0.455,0.6698],[25.0,1,0.4317,0.6928,0.455,0.6698],[29.08,1,0.6928,0.94,0.455,0.6698],[33.18,1,0.1165,0.3765,0.7201,0.9329],[37.26,1,0.3765,0.6341,0.7201,0.9329],[41.34,1,0.6341,0.94,0.7201,0.9329],[45.46,2,0.1165,0.4755,0.0734,0.4198],[49.54,2,0.4755,0.6406,0.0734,0.4198],[51.58,2,0.6406,0.94,0.0734,0.4198],[55.62,2,0.1165,0.3799,0.6025,0.9504],[59.74,2,0.3799,0.674,0.6025,0.9504],[63.84,2,0.674,0.94,0.6025,0.9504],[67.94,3,0.1165,0.4541,0.0726,0.3243],[72.0,3,0.4541,0.7021,0.0726,0.3243],[76.12,3,0.7021,0.94,0.0726,0.3243],[80.14,3,0.1165,0.383,0.3731,0.6799],[84.32,3,0.383,0.5427,0.3731,0.6799],[88.38,3,0.5427,0.7423,0.3731,0.6799],[92.5,3,0.7423,0.94,0.3731,0.6799],[96.58,3,0.1165,0.4374,0.7288,0.9504],[100.68,3,0.4374,0.6855,0.7288,0.9504],[104.78,3,0.6855,0.94,0.7288,0.9504],[108.86,4,0.1165,0.4025,0.0726,0.2902],[112.92,4,0.4025,0.6406,0.0726,0.2902],[117.02,4,0.6406,0.94,0.0726,0.2902],[121.1,4,0.1165,0.5044,0.3306,0.6181],[125.18,4,0.5044,0.6961,0.3306,0.6181],[127.24,4,0.6961,0.94,0.3306,0.6181],[131.34,4,0.1165,0.3726,0.6584,0.9506],[135.42,4,0.3726,0.6696,0.6584,0.9506],[139.52,4,0.6696,0.94,0.6584,0.9506],[143.62,5,0.1165,0.4541,0.0726,0.3961],[147.7,5,0.4541,0.7021,0.0726,0.3961],[151.78,5,0.7021,0.94,0.0726,0.3961],[155.88,5,0.1165,0.4432,0.6174,0.9502],[160.02,5,0.4432,0.6763,0.6174,0.9502],[164.1,5,0.6763,0.94,0.6174,0.9502],[168.16,6,0.1165,0.365,0.0726,0.3799],[172.54,6,0.365,0.6026,0.0726,0.3799],[176.98,6,0.6026,0.692,0.0726,0.3799],[179.08,6,0.692,0.94,0.0726,0.3799],[183.18,6,0.1165,0.3799,0.4548,0.5927],[187.3,6,0.3799,0.6078,0.4548,0.5927],[191.48,6,0.6078,0.8209,0.4548,0.5927],[195.8,6,0.8209,0.94,0.4548,0.5927]];

const LYRICS_IN_PAGE={
  "noite-feliz": "Calmo\n\n1ª estrofe · Mulheres em uníssono\nNoite feliz! Noite feliz!\nÓ Senhor, Deus de amor\nPobrezinho nasceu em Belém;\nEis na lapa Jesus, nosso bem;\nDorme em paz, Ó Jesus!\nDorme em paz, Ó Jesus!\n\n2ª estrofe · Homens em uníssono\nNoite feliz! Noite feliz!\nÓ Jesus, Deus da luz,\nQuão afável é teu coração\nPois quiseste nascer nosso irmão\nE a nós todos salvar!\nE a nós todos salvar!\n\n3ª estrofe · Divisão de vozes\nNoite feliz! Noite feliz!\nEis no ar, vêm cantar\nAos pastores os anjos do céu,\nAnunciando a vinda de Deus\nDe Jesus Salvador!\nDe Jesus Salvador!",
  "estrela": "Mulheres\n\nNuma noite clara de luar\nHá muito tempo atrás\nCom a cidade a dormir\nE estrelas a brilhar\n\nFoi numa vila bem comum\nOnde o Salvador nasceu\nAssim o mundo conheceu\nQuem a luz nos deu\n\nTodos\n\nE ao buscar a luz\nEm dias em que a paz\nJá não se pode achar\nA mansa voz vamos ouvir\nNos sussurrar e na escuridão\nA estrela vai ainda iluminar\n\nMuitas vezes nós não\nConseguimos encontrar Jesus\nE não sentimos sua paz\nNem vemos sua luz\n\nMas o Senhor sempre está\nPronto a nos iluminar\nE a paz que estamos a buscar\nIremos encontrar\n\nA estrela vai, vai nos iluminar",
  "emanuel": "Só homens\n\n1.\nÓ, vem; ó, vem, Emanuel,\nVem e liberta Israel,\nQue chora de tristeza e dor\nÀ espera de seu Salvador.\n\nAlegra‑te, ó Israel!\nA ti virá Emanuel.\n\n2.\nÓ, vem a Tua luz nos dar\nE nossa alma alegrar!\nDispersa a densa escuridão,\nVencendo a morte e a aflição.\n\nAlegra‑te, ó Israel!\nA ti virá Emanuel.\n\n3.\nÓ, vem, ó Filho de Davi,\nVem nossos passos conduzir.\nProtege‑nos de todo mal,\nDe volta ao lar celestial.\n\nAlegra‑te, ó Israel!\nA ti virá Emanuel.\n\n4.\nÓ, vem sobre as nações reinar\nE toda a Terra governar.\nVem a discórdia desfazer;\nÓ Rei, vem Tua paz trazer.\n\nAlegra‑te, ó Israel!\nA ti virá Emanuel.",
  "menino": "Só mulheres\n\n1.\nQuem é o menino a dormir\nNos braços de Maria?\nA Quem os anjos vêm saudar\nCom hinos de alegria:\n“Nasceu o Salvador,\nJesus, o Cristo, o Senhor!\nPastores, contemplai\nO Filho de Maria”.\n\n2.\nNa manjedoura repousou\nO Filho tão amado.\nO mundo Ele quis livrar\nDo jugo do pecado.\nNa cruz Jesus sofreu,\nPor todos Ele intercedeu.\nLouvor e graças dai\nAo Filho de Maria.\n\n3.\nPastores, reis, vinde ofertar\nIncenso, ouro e mirra\nAo Rei dos reis, que redenção\nNos trouxe neste dia.\nCantai em alta voz\nAo que salvou a todos nós.\nHonra e glória dai\nAo Filho de Maria."
};
for(const song of SONGS){if(LYRICS_IN_PAGE[song.id])song.lyrics=LYRICS_IN_PAGE[song.id];}
const MUNDO_READING="https://www.churchofjesuschrist.org/study/manual/hymns/joy-to-the-world?lang=por#figure1_p2";
