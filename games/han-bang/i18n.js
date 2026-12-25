// 한 방 - 여러 언어. 화면에 뜨는 한국어를 고른 언어로 바꾼다.  한국어|영어|일본어|중국어|스페인어
'use strict';
const I18N=(()=>{
const LANGS=['ko','en','ja','zh','es'],NAMES={ko:'한국어',en:'English',ja:'日本語',zh:'中文',es:'Español'},VOICE={ko:'ko-KR',en:'en-US',ja:'ja-JP',zh:'zh-CN',es:'es-ES'};
const D={},RX=[];let i=0;
const names=`Marvin Stone;Igor Vasilenko;Grey Holden;Han Do-yun;Ramon Aguilar;Tarek Mansour;Deshawn Reeves;Nikolai Dragovic;Vincent Moretti;Jacob Ware;Seo I-jun;Obi Nwankwo;Diego Salgado;Sven Holm;Carlos Figuera;Ben Cross;Malik Johnson;Oskar Lehmann;Ken Takeda;Luka Petrov;Joel Batista;King Adeyo;Choi Kang-san;Pablo Rios;Frank Doyle;Dylan Parker;Hasan Orhan;Terrence Blake;Anton Kuzmin;Miguel Santos;Park Tae-pung;Leon Dubois;Sam Olu;Walter Grimm;Erik Sund;Jorge Mendoza;Tyler Brooks;Nguyen Minh;Kofi Mensah;Ivan Novak;Luis Garcia;Jerome Pitt;Kang Ba-da;Rashid Karim;Tom Hardigan;Pedro Vila;Bruno Kess;Alan Peake;Yu Jin-ho;Barry Knox`.split(';');
const nicks=`Belt Keeper;Siberian Hammer;Last Legend;Blue Dragon;The Bull;Desert Spear;Thunder;Ice Wall;The Gentleman;Demolition;Lightning;Leopard;The Blade;Viking;Furnace;The Surgeon;Express;Clockmaker;Black Wind;The Bear;Samba;The King;The Rock;Viper;Dockworker;Surfer;Rampart;Echo;Locomotive;Ringing Bell;Typhoon;Fog;Baobab;Gravedigger;Arctic Fox;Sunflower;Linebacker;Bamboo;Drumbeat;The Axe;Pigeon;Bubblegum;The Wave;Hourglass;Milkman;The Baker;Rookie;The Library;The Kid;Punchbag`.split(';');
DATA.L.forEach((b,k)=>{D[b.name]=[names[k],names[k],names[k],names[k]];D[b.nick]=[nicks[k],nicks[k],nicks[k],nicks[k]]});
`미국|USA|アメリカ|美国|EE. UU.
러시아|Russia|ロシア|俄罗斯|Rusia
아일랜드|Ireland|アイルランド|爱尔兰|Irlanda
대한민국|Korea|韓国|韩国|Corea
멕시코|Mexico|メキシコ|墨西哥|México
이집트|Egypt|エジプト|埃及|Egipto
세르비아|Serbia|セルビア|塞尔维亚|Serbia
이탈리아|Italy|イタリア|意大利|Italia
영국|UK|イギリス|英国|Reino Unido
나이지리아|Nigeria|ナイジェリア|尼日利亚|Nigeria
콜롬비아|Colombia|コロンビア|哥伦比亚|Colombia
노르웨이|Norway|ノルウェー|挪威|Noruega
쿠바|Cuba|キューバ|古巴|Cuba
호주|Australia|オーストラリア|澳大利亚|Australia
독일|Germany|ドイツ|德国|Alemania
일본|Japan|日本|日本|Japón
불가리아|Bulgaria|ブルガリア|保加利亚|Bulgaria
브라질|Brazil|ブラジル|巴西|Brasil
가나|Ghana|ガーナ|加纳|Ghana
아르헨티나|Argentina|アルゼンチン|阿根廷|Argentina
튀르키예|Türkiye|トルコ|土耳其|Turquía
우크라이나|Ukraine|ウクライナ|乌克兰|Ucrania
필리핀|Philippines|フィリピン|菲律宾|Filipinas
프랑스|France|フランス|法国|Francia
케냐|Kenya|ケニア|肯尼亚|Kenia
스웨덴|Sweden|スウェーデン|瑞典|Suecia
페루|Peru|ペルー|秘鲁|Perú
베트남|Vietnam|ベトナム|越南|Vietnam
체코|Czechia|チェコ|捷克|Chequia
스페인|Spain|スペイン|西班牙|España
모로코|Morocco|モロッコ|摩洛哥|Marruecos
포르투갈|Portugal|ポルトガル|葡萄牙|Portugal
오스트리아|Austria|オーストリア|奥地利|Austria
캐나다|Canada|カナダ|加拿大|Canadá
한 방|ONE PUNCH|一撃|一拳|UN GOLPE
스피드|Speed|スピード|速度|Velocidad
펀치력|Power|パンチ力|力量|Potencia
지구력|Stamina|スタミナ|耐力|Aguante
맷집|Chin|打たれ強さ|抗击打|Encaje
아케이드 모드|Arcade Mode|アーケード|街机模式|Modo Arcade
리그 모드|League Mode|リーグ|联赛模式|Modo Liga
온라인 대전|Online Match|オンライン対戦|在线对战|Combate en línea
멀리 있는 친구와 초대 코드로|Fight a friend anywhere with an invite code|離れた友達と招待コードで|用邀请码与远方朋友对战|Con un amigo, mediante un código
열 명을 꺾고 챔피언까지. 단판 승부와 둘이서 대결도|Beat ten rivals for the belt. Quick and two-player bouts too|10人を倒して王者へ。一試合と二人対戦も|击败十人夺得金腰带，也可单场或双人对战|Vence a diez rivales. También combate rápido y a dos
4부에서 시작해 1부 우승까지|Rise from Division 4 to win Division 1|4部から1部優勝を目指す|从丁级一路打到甲级冠军|Sube de 4.ª a campeón de 1.ª
체육관|Gym|ジム|训练馆|Gimnasio
콤보, 회피, 파워, 자유 연습|Combos, dodging, power, free sparring|コンボ、回避、パワー、自由練習|连击、闪避、力量、自由练习|Combos, esquivas, potencia y práctica libre
선수 명단|Boxers|選手名鑑|拳手名单|Boxeadores
50명의 기록과 능력치|Records and ratings of all 50|50人の戦績と能力|50名拳手的战绩与能力|Récords y nivel de los 50
조작법|Controls|操作方法|操作说明|Controles
처음이라면 여기부터|Start here if you are new|初めての人はここから|新手先看这里|Empieza por aquí
설정|Settings|設定|设置|Ajustes
소리, 난이도, 카메라|Sound, difficulty, camera|音、難易度、カメラ|声音、难度、镜头|Sonido, dificultad y cámara
언어|Language|言語|语言|Idioma
방향키|Arrows|方向キー|方向键|Flechas
이동|Move|移動|移动|Mover
선택|Select|決定|选择|Elegir
뒤로|Back|戻る|返回|Atrás
위아래로 고르고 Enter|Up and down to choose, then Enter|上下で選んでEnter|上下选择后按Enter|Arriba o abajo y luego Enter
1P 선수|Player 1|1Pの選手|1P 拳手|Jugador 1
내 선수|My Boxer|自分の選手|我的拳手|Mi boxeador
2P 선수|Player 2|2Pの選手|2P 拳手|Jugador 2
상대 선수|Opponent|相手の選手|对手|Rival
경기 규칙|Bout Rules|試合ルール|比赛规则|Reglas
경기 시작|Start the Bout|試合開始|开始比赛|Empezar
라운드|Rounds|ラウンド|回合|Asaltos
라운드 시간|Round length|ラウンド時間|回合时间|Duración
링|Ring|リング|擂台|Ring
난이도|Difficulty|難易度|难度|Dificultad
푸른 체육관|Blue Gym|青いジム|蓝色训练馆|Gimnasio Azul
상아 회관|Ivory Hall|象牙会館|象牙会馆|Sala Marfil
금빛 경기장|Golden Arena|黄金アリーナ|金色体育馆|Arena Dorada
붉은 돔|Red Dome|赤いドーム|红色穹顶|Cúpula Roja
하얀 궁전|White Palace|白い宮殿|白色宫殿|Palacio Blanco
쉬움|Easy|やさしい|简单|Fácil
보통|Normal|ふつう|普通|Normal
어려움|Hard|むずかしい|困难|Difícil
키(cm)|Height (cm)|身長(cm)|身高(cm)|Altura (cm)
몸무게(kg)|Weight (kg)|体重(kg)|体重(kg)|Peso (kg)
종합|Overall|総合|综合|Total
연타해서 일어나라!|Mash punches to get up!|連打して立ち上がれ！|连按出拳站起来！|¡Golpea sin parar para levantarte!
다시 보기|Replay|リプレイ|回放|Repetición
어퍼|Upper|アッパー|上勾|Gancho alto
훅|Hook|フック|勾拳|Gancho
스트레이트|Cross|ストレート|直拳|Directo
밖|Out|外|圈外|Lejos
훈련|Training|練習|训练|Práctica
홍코너|Red corner|赤コーナー|红角|Esquina roja
청코너|Blue corner|青コーナー|蓝角|Esquina azul
준비|Ready|よーい|准备|Preparados
시작!|Go!|始め！|开始！|¡Ya!
마지막 회|Final Round|最終ラウンド|最后一回合|Último asalto
싸워라!|FIGHT!|ファイト！|开打！|¡A pelear!
연타|hits|連打|连击|golpes
피했다!|Dodged!|かわした！|闪开了！|¡Esquivado!
다운!|DOWN!|ダウン！|击倒！|¡AL SUELO!
다운|Down|ダウン|击倒|Al suelo
무승부|Draw|引き分け|平局|Empate
판정|Decision|判定|点数判定|Decisión
잽|Jab|ジャブ|刺拳|Jab
어퍼컷|Uppercut|アッパーカット|上勾拳|Uppercut
보디 잽|Body jab|ボディジャブ|腹部刺拳|Jab al cuerpo
보디 블로|Body blow|ボディブロー|腹部重拳|Golpe al cuerpo
적중 / 시도|Landed / thrown|命中 / 手数|命中 / 出拳|Acertados / lanzados
적중률|Accuracy|命中率|命中率|Precisión
준 피해|Damage dealt|与ダメージ|造成伤害|Daño causado
다운시킴|Knockdowns|ダウン奪取|击倒对手|Derribos
회피|Dodges|回避|闪避|Esquivas
상대 숨이 가쁘다. 몸통을 더 때려!|He's gasping. Keep going to the body!|相手は息切れだ。もっとボディを打て！|他喘不过气了，继续打身体！|Le falta aire. ¡Más al cuerpo!
허공을 치고 있어. 거리를 좁히고 잽부터!|You're hitting air. Close in and start with the jab!|空振りが多い。距離を詰めてジャブからだ！|打空太多了，靠近些，先用刺拳！|Golpeas al aire. ¡Acércate y empieza con el jab!
너무 맞는다. 가드를 올리고, 피한 다음에 받아쳐!|You're taking too many. Guard up, dodge, then counter!|もらいすぎだ。ガードを上げ、かわして打ち返せ！|挨得太多了，举起防守，闪开再反击！|Recibes demasiado. ¡Guardia arriba, esquiva y contraataca!
주먹을 아껴. 숨이 차면 힘도 빠진다!|Save your punches. No breath, no power!|手数を抑えろ。息が切れると力も落ちる！|省着点出拳，喘了就没力气！|Guarda golpes. ¡Sin aire no hay fuerza!
한 방이 찼다. 틈이 보이면 끝내!|The big punch is ready. End it when he opens up!|一撃が溜まった。隙を見て決めろ！|重拳已蓄满，看准空当解决他！|El gran golpe está listo. ¡Acaba cuando se abra!
좋아, 그대로 밀어붙여!|Good. Keep the pressure on!|いいぞ、そのまま押せ！|很好，继续压上！|¡Bien, sigue presionando!
다음 회|Next round|次のラウンド|下一回合|Siguiente asalto
얼음 찜질|Ice pack|氷で冷やす|冰敷|Hielo
체력을 많이 되찾는다|Recovers a lot of health|体力を大きく回復|大量恢复体力|Recupera mucha salud
물과 심호흡|Water and deep breaths|水と深呼吸|喝水和深呼吸|Agua y aire
지구력을 많이 되찾는다|Recovers a lot of stamina|スタミナを大きく回復|大量恢复耐力|Recupera mucho aguante
골고루|A bit of both|バランスよく|兼顾|Un poco de todo
체력과 지구력을 조금씩|Some health and some stamina|体力とスタミナを少しずつ|体力和耐力各恢复一些|Algo de salud y algo de aguante
끝내 가리지 못했다|Nothing between them|決着つかず|难分高下|Sin vencedor
권투일보|THE BOXING DAILY|拳闘日報|拳击日报|DIARIO DEL BOXEO
체육 1면|Sports, page 1|スポーツ1面|体育头版|Deportes, portada
다시 붙기|Rematch|再戦|再战|Revancha
계속|Continue|次へ|继续|Continuar
잠시 멈춤|Paused|一時停止|暂停|Pausa
계속하기|Resume|続ける|继续比赛|Seguir
카메라|Camera|カメラ|镜头|Cámara
소리 크기|Volume|音量|音量|Volumen
기권하기 (패배)|Forfeit (loss)|棄権する（負け）|弃权（判负）|Abandonar (derrota)
그만두기|Quit|やめる|退出|Salir
옆에서|Side|横から|侧面|Lateral
가까이|Close|近く|近景|Cerca
위에서|High|上から|俯视|Desde arriba
기권|forfeit|棄権|弃权|abandono
콤보 미트|Combo Mitts|コンボミット|连击手靶|Manoplas
코치가 부르는 순서대로 때린다|Hit the combinations your coach calls|コーチの指示どおりに打つ|按教练报出的顺序出拳|Golpea en el orden que diga el entrenador
회피 훈련|Dodge Drill|回避練習|闪避训练|Esquivas
날아오는 주먹을 숙이거나 젖혀 피한다|Duck or lean away from the punches|飛んでくるパンチをかわす|低头或后仰躲开来拳|Agáchate o échate atrás
파워 훈련|Power Drill|パワー練習|力量训练|Potencia
정해진 시간 안에 가장 세게 때린다|Hit as hard as you can before time runs out|制限時間内にできるだけ強く打つ|在限定时间内全力出拳|Pega lo más fuerte posible antes del final
자유 연습|Free Sparring|自由練習|自由练习|Práctica libre
시간제한 없이 마음껏|No clock, no pressure|時間制限なし|不限时间|Sin límite de tiempo
코치|Coach|コーチ|教练|Entrenador
미트|Mitts|ミット|手靶|Manoplas
잽 J|Jab J|ジャブ J|刺拳 J|Jab J
스트레이트 K|Cross K|ストレート K|直拳 K|Directo K
훅 L|Hook L|フック L|勾拳 L|Gancho L
어퍼 I|Upper I|アッパー I|上勾 I|Uppercut I
S+J 보디|S+J body|S+J ボディ|S+J 身体|S+J cuerpo
S+K 보디|S+K body|S+K ボディ|S+K 身体|S+K cuerpo
Q 숙이기 / E 젖히기|Q duck / E lean back|Qダッキング / Eスウェー|Q低头 / E后仰|Q agacharse / E atrás
마음껏 때려라|Let them fly|思いきり打て|尽情出拳|Pega con todo
최고|Superb|最高|完美|Excelente
훌륭함|Great|すばらしい|优秀|Muy bien
좋음|Good|よい|不错|Bien
아쉬움|Not quite|おしい|差一点|Casi
도전자|Challenger|挑戦者|挑战者|Aspirante
새 선수|New Boxer|新しい選手|新拳手|Nuevo boxeador
이름|Name|名前|姓名|Nombre
얼굴|Face|顔|面孔|Cara
피부|Skin|肌|肤色|Piel
유형|Style|スタイル|风格|Estilo
트렁크|Trunks|トランクス|短裤|Calzón
글러브|Gloves|グローブ|拳套|Guantes
키|Height|身長|身高|Altura
몸무게|Weight|体重|体重|Peso
이 선수로 시작|Start with this boxer|この選手で始める|用这名拳手开始|Empezar con él
순위, 능력치, 전적|Rank, ratings, record|順位、能力、戦績|排名、能力、战绩|Puesto, nivel y récord
타격음|Punch sounds|打撃音|打击音|Golpes
음악|Music|音楽|音乐|Música
관중|Crowd|観客|观众|Público
목소리|Voice|声|语音|Voz
화면 흔들림|Screen shake|画面の揺れ|画面震动|Temblor
그림 선명도|Sharpness|画質|清晰度|Nitidez
빠르게|Fast|速さ優先|流畅|Rápida
선명하게|Sharp|きれい|清晰|Nítida
파이트|Fight|ファイト|开打|A pelear
앞뒤로 움직이기|Move in and out|前後に動く|前后移动|Avanzar y retroceder
링을 돌며 옆으로|Circle sideways|リングを回る|绕圈移动|Rodear al rival
누른 채 때리면 몸통 공격|Hold while punching for the body|押しながら打つとボディ|按住出拳可攻击身体|Mantén y golpea al cuerpo
잽: 빠르고 안전하다|Jab: fast and safe|ジャブ：速くて安全|刺拳：快速又安全|Jab: rápido y seguro
훅: 가까이서 강하다|Hook: strong up close|フック：接近戦で強い|勾拳：近身威力大|Gancho: fuerte de cerca
어퍼컷: 숙인 상대도 맞는다|Uppercut: catches duckers|アッパー：かがんだ相手にも当たる|上勾拳：能打中低头的对手|Uppercut: alcanza al agachado
한 방: 느리지만 가장 세다|Big punch: slow but strongest|一撃：遅いが最強|重拳：慢但最强|Gran golpe: lento, el más fuerte
가드 (S를 누르면 몸통 가드)|Guard (add S for the body)|ガード（Sでボディ）|防守（加S护身体）|Guardia (con S, el cuerpo)
숙이기 / 젖히기|Duck / lean back|ダッキング / スウェー|低头 / 后仰|Agacharse / echarse atrás
피하고 받아쳐라.|Dodge, then counter.|かわして打ち返せ。|闪开再反击。|Esquiva y contraataca.
주먹이 닿기 직전에 피하면 시간이 느려진다. 그때 때리면 카운터다.|Dodge at the last moment and time slows. Hit then for a counter.|直前でかわすと時間が遅くなる。そこで打てばカウンター。|在拳头到达前闪开，时间会变慢，这时出拳就是反击。|Esquiva en el último instante y el tiempo se frena. Golpea entonces.
붉은 막대가 차면 O.|Red bar full? Press O.|赤いバーが満ちたらO。|红条满了就按O。|¿Barra roja llena? Pulsa O.
훨씬 강한 한 방이 나간다.|It unleashes a far stronger punch.|はるかに強い一撃が出る。|会打出强得多的一拳。|Sale un golpe mucho más fuerte.
몸통을 때려라.|Work the body.|ボディを打て。|攻击身体。|Trabaja el cuerpo.
상대의 지구력 최대치가 깎여 주먹이 약해진다.|It cuts his maximum stamina and weakens his punches.|相手の最大スタミナが減り、パンチが弱くなる。|降低对手耐力上限，使其拳头变弱。|Reduce su aguante máximo y debilita sus golpes.
쓰러지면 연타.|Mash when you're down.|倒れたら連打。|倒地就连按。|Si caes, pulsa sin parar.
J와 K를 번갈아 눌러 열을 세기 전에 일어난다. 한 회에 세 번 쓰러지면 진다.|Alternate J and K to beat the count of ten. Three knockdowns in a round and you lose.|JとKを交互に押してテンカウント前に立つ。1ラウンド3ダウンで負け。|交替按J和K，在数到十之前站起来。一回合倒地三次即判负。|Alterna J y K antes de la cuenta de diez. Tres caídas en un asalto y pierdes.
2P 키보드:|2P keyboard:|2Pキーボード：|2P 键盘：|Teclado 2P:
방향키, 숫자판 1 2 3 5 펀치, 6 한 방, 0 가드, 7 9 피하기|arrows, numpad 1 2 3 5 punch, 6 big punch, 0 guard, 7 9 dodge|方向キー、テンキー1 2 3 5パンチ、6一撃、0ガード、7 9回避|方向键，小键盘1 2 3 5出拳，6重拳，0防守，7 9闪避|flechas; numérico 1 2 3 5 golpes, 6 gran golpe, 0 guardia, 7 9 esquiva
게임패드:|Gamepad:|ゲームパッド：|手柄：|Mando:
X Y B A 펀치, RB 한 방, LB 가드, LT RT 피하기|X Y B A punch, RB big punch, LB guard, LT RT dodge|X Y B Aパンチ、RB一撃、LBガード、LT RT回避|X Y B A出拳，RB重拳，LB防守，LT RT闪避|X Y B A golpes, RB gran golpe, LB guardia, LT RT esquiva
알겠다|Got it|わかった|知道了|Entendido
스트|Cross|ストレート|直拳|Directo
숙임|Duck|かがむ|低头|Abajo
젖힘|Lean|そらす|后仰|Atrás
가드|Guard|ガード|防守|Guardia
몸통|Body|ボディ|身体|Cuerpo
링에 불을 켜는 중…|Turning on the ring lights…|リングの照明を点けています…|正在点亮擂台灯光…|Encendiendo las luces del ring…
챔피언 도전|Title Run|王座挑戦|挑战冠军|Camino al título
단판 승부|Quick Bout|一試合|单场比赛|Combate rápido
선수 50명 중에서 골라 바로 붙는다|Pick from 50 boxers and fight|50人から選んですぐ対戦|从50名拳手中选择直接开打|Elige entre 50 y a pelear
둘이서 대결|Two Players|二人で対戦|双人对战|Dos jugadores
한 컴퓨터에서 두 명이 함께|Two people on one computer|1台のパソコンで二人|两人共用一台电脑|Dos personas en un ordenador
구경하기|Watch|観戦|观战|Mirar
컴퓨터끼리 붙는 경기|Computer against computer|コンピューター同士の試合|电脑之间的比赛|Máquina contra máquina
점수표|High Scores|ハイスコア|排行榜|Récords
아케이드 최고 기록|Best arcade runs|アーケードの最高記録|街机最佳成绩|Mejores partidas
도전할 선수|Choose Your Boxer|挑戦する選手|选择拳手|Elige boxeador
누구든 챔피언이 될 수 있다|Anyone can be champion|誰でも王者になれる|谁都能成为冠军|Cualquiera puede ser campeón
마지막 상대: 챔피언|Final Opponent: the Champion|最後の相手：王者|最终对手：冠军|Rival final: el campeón
링으로|To the Ring|リングへ|上擂台|Al ring
보너스 게임|Bonus Stage|ボーナスステージ|奖励关|Bonus
이어서 싸울까?|Fight on?|まだ戦うか？|继续战斗吗？|¿Seguir luchando?
여기까지|That's it|ここまで|到此为止|Hasta aquí
새 챔피언!|New Champion!|新王者！|新冠军！|¡Nuevo campeón!
도전 끝|Run Over|挑戦終了|挑战结束|Fin del camino
점수표 보기|See High Scores|ハイスコアを見る|查看排行榜|Ver récords
아케이드 점수표|Arcade High Scores|アーケードのハイスコア|街机排行榜|Récords arcade
순위|Rank|順位|排名|Puesto
선수|Boxer|選手|拳手|Boxeador
꺾은 상대|Beaten|倒した相手|击败|Vencidos
점수|Score|スコア|得分|Puntos
챔피언|Champion|王者|冠军|Campeón
아직 기록이 없다. 첫 줄의 주인이 되어 보자.|No records yet. Be the first.|まだ記録がない。最初の一人になろう。|还没有记录，来做第一个吧。|Aún no hay récords. Sé el primero.
1부 리그|Division 1|1部リーグ|甲级联赛|1.ª División
2부 리그|Division 2|2部リーグ|乙级联赛|2.ª División
3부 리그|Division 3|3部リーグ|丙级联赛|3.ª División
4부 리그|Division 4|4部リーグ|丁级联赛|4.ª División
이번 주 상대|This week's opponent|今週の相手|本周对手|Rival de la semana
경기하러 가기|Go to the Bout|試合へ|去比赛|Ir al combate
훈련하기|Train|練習する|训练|Entrenar
경기 전에 한 번 능력치를 올린다|Raise your ratings once before the bout|試合前に一度だけ能力を上げる|赛前可提升一次能力|Mejora una vez antes del combate
내 선수|My Boxer|自分の選手|我的拳手|Mi boxeador
은퇴하고 새로 시작|Retire and start over|引退してやり直す|退役并重新开始|Retirarse y empezar de nuevo
정말 은퇴할까?|Really retire?|本当に引退する？|真的要退役吗？|¿Retirarse de verdad?
아니, 계속 싸운다|No, keep fighting|いや、戦い続ける|不，继续战斗|No, sigo peleando
은퇴시킨다|Retire|引退させる|退役|Retirar
승|W|勝|胜|V
무|D|分|平|E
패|L|敗|负|D
승점|Pts|勝点|积分|Pts
1위가 챔피언|1st place is champion|1位が王者|第1名为冠军|El 1.º es campeón
리그 챔피언!|League Champion!|リーグ優勝！|联赛冠军！|¡Campeón de liga!
시즌 종료|Season Over|シーズン終了|赛季结束|Fin de temporada
이제 모두가 이 벨트를 노린다.|Now everyone wants that belt.|これからは誰もがこのベルトを狙う。|现在人人都盯着这条腰带。|Ahora todos quieren ese cinturón.
다음 시즌에는 더 센 상대가 기다린다.|Tougher opponents wait next season.|来季はさらに強い相手が待つ。|下赛季有更强的对手。|La próxima temporada trae rivales más duros.
다시 올라오면 된다.|You can climb back.|また上がればいい。|再打回来就好。|Ya volverás a subir.
다음 시즌|Next Season|次のシーズン|下赛季|Siguiente temporada
가드 붕괴|GUARD BROKEN|ガード崩壊|破防|GUARDIA ROTA
카운터!|COUNTER!|カウンター！|反击！|¡CONTRAGOLPE!
한 방!!|ONE PUNCH!!|一撃！！|一拳！！|¡¡GOLPAZO!!
휘청!|STAGGERED!|ぐらついた！|摇摇欲坠！|¡TAMBALEA!
박스!|Box!|ボックス！|继续！|¡Box!
아웃복서|Out-boxer|アウトボクサー|外围型|Estilista
강타자|Slugger|ハードパンチャー|重炮手|Pegador
압박형|Pressure fighter|インファイター|压迫型|Presionador
카운터|Counter-puncher|カウンター型|反击型|Contragolpeador
거리를 두고 잽으로 풀어 간다|Keeps his distance and works the jab|距離をとってジャブで組み立てる|保持距离，用刺拳掌控|Guarda la distancia y usa el jab
느리지만 한 방이 무섭다|Slow, but one punch can end it|遅いが一撃が怖い|慢但一拳致命|Lento, pero un golpe basta
쉬지 않고 파고든다|Never stops coming forward|休まず前に出る|不停逼近|No deja de avanzar
피하고 받아친다|Slips and punishes|かわして打ち返す|闪开后反击|Esquiva y castiga
빨강|Red|赤|红|Rojo
파랑|Blue|青|蓝|Azul
검정|Black|黒|黑|Negro
하양|White|白|白|Blanco
금색|Gold|金|金|Oro
초록|Green|緑|绿|Verde
보라|Purple|紫|紫|Morado
주황|Orange|オレンジ|橙|Naranja
분홍|Pink|ピンク|粉|Rosa
하늘|Sky|水色|天蓝|Celeste
은색|Silver|銀|银|Plata
자주|Maroon|えんじ|绛红|Granate
기본|Natural|標準|默认|Natural
밝게|Light|明るい|浅|Clara
태운|Tanned|日焼け|晒黑|Bronceada
갈색|Brown|褐色|棕|Morena
짙은|Dark|濃い|深|Oscura
붉은|Ruddy|赤み|红润|Rojiza
방 만들기|Create a Room|部屋を作る|创建房间|Crear sala
내가 초대 코드를 만들어 친구에게 보낸다|Make an invite code and send it to a friend|招待コードを作って友達に送る|生成邀请码发给朋友|Crea un código y envíalo
방에 들어가기|Join a Room|部屋に入る|加入房间|Entrar en una sala
친구에게 받은 초대 코드를 넣는다|Enter the code your friend sent|友達からもらったコードを入れる|输入朋友发来的邀请码|Pega el código de tu amigo
서버를 거치지 않고 두 기기를 바로 잇는다. 코드를 주고받는 동안 이 화면을 닫지 말 것.|The two devices connect directly, with no game server. Keep this screen open while you swap codes.|サーバーを通さず2台を直接つなぐ。コードを交換する間は画面を閉じないこと。|两台设备直接连接，不经过服务器。交换代码时请勿关闭此画面。|Los dos equipos se conectan directamente. No cierres esta pantalla mientras intercambiáis códigos.
코드를 만드는 중…|Making a code…|コードを作成中…|正在生成代码…|Creando código…
1. 이 초대 코드를 친구에게 보낸다|1. Send this invite code to your friend|1. この招待コードを友達に送る|1. 把这个邀请码发给朋友|1. Envía este código a tu amigo
2. 친구가 보내 준 답장 코드를 붙여 넣는다|2. Paste the reply code your friend sends back|2. 友達の返信コードを貼り付ける|2. 粘贴朋友发回的回复码|2. Pega el código de respuesta
1. 친구의 초대 코드를 붙여 넣는다|1. Paste your friend's invite code|1. 友達の招待コードを貼り付ける|1. 粘贴朋友的邀请码|1. Pega el código de invitación
2. 이 답장 코드를 친구에게 보낸다|2. Send this reply code to your friend|2. この返信コードを友達に送る|2. 把回复码发给朋友|2. Envía este código de respuesta
복사하기|Copy|コピー|复制|Copiar
복사했다|Copied|コピーした|已复制|Copiado
답장 코드 만들기|Make a Reply Code|返信コードを作る|生成回复码|Crear respuesta
연결하기|Connect|接続する|连接|Conectar
연결하는 중…|Connecting…|接続中…|正在连接…|Conectando…
친구가 연결하기를 기다리는 중…|Waiting for your friend to connect…|友達の接続を待っています…|正在等待朋友连接…|Esperando a tu amigo…
코드가 맞지 않는다. 처음부터 끝까지 복사했는지 확인하자.|That code doesn't work. Check that you copied all of it.|コードが違う。全部コピーしたか確認しよう。|代码无效，请确认已完整复制。|El código no sirve. Comprueba que lo copiaste entero.
연결하지 못했다. 두 사람 모두 처음부터 다시 해 보자.|Couldn't connect. Both of you, start again.|接続できなかった。二人とも最初からやり直そう。|连接失败，请双方重新开始。|No se pudo conectar. Empezad los dos de nuevo.
연결됐다. 상대가 고르기를 기다리는 중…|Connected. Waiting for the other player…|接続完了。相手の選択を待っています…|已连接，正在等待对方选择…|Conectado. Esperando al otro jugador…
상대가 나갔다|Opponent left|相手が退出した|对方已离开|El rival se ha ido
연결이 끊겼다.|The connection was lost.|接続が切れた。|连接已断开。|Se perdió la conexión.
상대가 준비하기를 기다리는 중…|Waiting for the other corner…|相手の準備を待っています…|正在等待对方准备…|Esperando a la otra esquina…
온라인|Online|オンライン|在线|En línea`.split('\n').forEach(l=>{const a=l.split('|');D[a[0]]=a.slice(1)});
// 숫자나 이름이 들어가는 글
const X=(r,en,ja,zh,es)=>RX.push([r,[en,ja,zh,es]]);
X(/^(.+?)[이가] 열 명을 모두 꺾고 벨트를 허리에 둘렀다\.$/,'$1 beat all ten and put on the belt.','$1が10人全員を倒し、ベルトを巻いた。','$1击败全部十人，戴上了金腰带。','$1 venció a los diez y se ciñó el cinturón.');
X(/^(.+?)[은는] (\d+)명을 꺾었다\.$/,'$1 beat $2.','$1は$2人を倒した。','$1击败了$2人。','$1 venció a $2.');
X(/^(.+?)[은는] (\d+)회까지 가는 접전 끝에 (.+?)[을를] 판정으로 꺾었다\. 부심 채점은 (.+?)였다\.$/,'$1 outpointed $3 after a hard-fought $2 rounds. The judges had it $4.','$1は$2ラウンドの接戦の末、$3を判定で下した。採点は$4。','$1经过$2回合激战，以点数击败$3。裁判打分为$4。','$1 venció a $3 por decisión tras $2 asaltos muy reñidos. Tarjetas: $4.');
X(/^(.+?)[은는] (\d+)회 (\d+)초 만에 (.+?)[을를] 쓰러뜨리고 (.+?)승을 거뒀다\.$/,'$1 put $4 down $3 seconds into round $2 to win by $5.','$1は$2回$3秒で$4を倒し、$5勝ちを収めた。','$1在第$2回合$3秒击倒$4，以$5获胜。','$1 tumbó a $4 a los $3 segundos del asalto $2 y ganó por $5.');
X(/^이날 가장 많은 피해를 준 주먹은 (.+?)\. (\d+)번 뻗어 (\d+)번을 맞혔고, 적중률은 (\d+)퍼센트였다\.$/,'The most damaging punch of the night was the $1. $3 of $2 punches landed, a rate of $4 percent.','最も効いたパンチは$1。$2発中$3発が命中し、命中率は$4パーセントだった。','当晚杀伤最大的是$1。出拳$2次命中$3次，命中率$4%。','El golpe más dañino fue el $1. Acertó $3 de $2, un $4 por ciento.');
X(/^상대 주먹을 (\d+)번이나 흘려보낸 몸놀림에 관중석이 술렁였다\.$/,'The crowd buzzed as $1 punches were made to miss.','$1回もパンチをかわす動きに客席がどよめいた。','$1次闪开对手的拳头，引得观众惊叹。','El público vibró con sus $1 esquivas.');
X(/^(.+?)[은는] (\d+)번 쓰러지고도 다시 일어났다\.$/,'$1 went down $2 times and got up every time.','$1は$2度倒れても立ち上がった。','$1倒地$2次仍重新站起。','$1 cayó $2 veces y siempre se levantó.');
X(/^(.+?)[은는] 한 번도 쓰러지지 않았다\.$/,'$1 was never down.','$1は一度も倒れなかった。','$1一次也没有倒下。','$1 no cayó ni una vez.');
X(/^두 선수는 (\d+)회를 모두 싸우고도 승부를 내지 못했다\. 부심 채점은 (.+?)였다\.$/,'After all $1 rounds nothing separated them. The judges had it $2.','両者は$1ラウンドを戦い抜いても決着がつかなかった。採点は$2。','双方战满$1回合仍未分胜负。裁判打分为$2。','Ni $1 asaltos bastaron para separarlos. Tarjetas: $2.');
X(/^(.+?)[은는] (\d부 리그)를 (\d+)위로 마쳤다\.(?: (.+))?$/,'$1 finished $2 in place $3. $4','$1は$2を$3位で終えた。$4','$1以第$3名结束$2。$4','$1 terminó $2 en el puesto $3. $4');
X(/^이변! (.+?)[이가] (.+?)[을를] 눕혔다$/,'Upset! $1 floors $2','番狂わせ！$1が$2を沈めた','爆冷！$1放倒$2','¡Sorpresa! $1 tumba a $2');
X(/^(.+?), 종이 한 장 차이 판정승$/,'$1 by a whisker','$1、紙一重の判定勝ち','$1以毫厘之差获胜','$1 gana por la mínima');X(/^(.+?), 판정으로 완승$/,'$1 wins clearly on points','$1、判定で完勝','$1以点数完胜','$1 gana con claridad');X(/^(.+?), 1회에 끝냈다$/,'$1 ends it in round one','$1、1回で決めた','$1首回合解决战斗','$1 lo acaba en el primero');
X(/^(.+?), (\d+)회 (.+?)승$/,'$1 wins by $3 in round $2','$1、$2回$3勝ち','$1第$2回合$3获胜','$1 gana por $3 en el asalto $2');
X(/^([^\/,]+), ([^\/,]+) 무승부$/,'$1 and $2 drew','$1と$2は引き分け','$1与$2战平','$1 y $2 empataron');X(/^([^\/,]+), ([^\/,]+)에게 (KO|판정)승$/,'$1 beat $2 ($3)','$1が$2に$3勝ち','$1胜$2（$3）','$1 venció a $2 ($3)');
X(/^지난주: (.+)$/,'Last week: $1','先週：$1','上周：$1','Semana pasada: $1');
X(/^(.+?)의 기록이 모두 지워진다\.$/,"$1's record will be erased.",'$1の記録はすべて消える。','$1的所有记录将被删除。','Se borrará todo el récord de $1.');
X(/^이기면 3점, KO로 이기면 1점 더, 비기면 1점\. (.+)\.$/,'Win 3 points, KO win 1 extra, draw 1. $1.','勝ち3点、KO勝ちはさらに1点、引き分け1点。$1。','胜3分，KO胜再加1分，平1分。$1。','Victoria 3 puntos, KO 1 más, empate 1. $1.');
X(/^(\d+)위까지 승격, 아래 (\d+)명은 강등$/,'Top $1 go up, bottom $2 go down','上位$1人が昇格、下位$2人が降格','前$1名升级，后$2名降级','Suben $1 y bajan $2');X(/^(\d+)위까지 승격$/,'Top $1 go up','上位$1人が昇格','前$1名升级','Suben $1');X(/^1위가 챔피언, 아래 (\d+)명은 강등$/,'1st is champion, bottom $1 go down','1位が王者、下位$1人が降格','第1名为冠军，后$1名降级','El 1.º es campeón; bajan $1');
X(/^이번 경기 ([\d,]+)점, 합계 ([\d,]+)점\.$/,'$1 points this bout, $2 in total.','この試合$1点、合計$2点。','本场$1分，合计$2分。','$1 puntos en este combate, $2 en total.');
X(/^([\d,]+)점 · 이어하기 (\d+)번$/,'$1 pts · $2 continues','$1点 · コンティニュー$2回','$1分 · 可继续$2次','$1 pts · $2 continuaciones');X(/^10연전\. 이어하기 3번$/,'Ten bouts, three continues','10連戦。コンティニュー3回','十连战，可继续3次','Diez combates, tres continuaciones');X(/^일어선다 \((\d+)번 남음\)$/,'Get up ($1 left)','立ち上がる（残り$1回）','站起来（剩$1次）','Levantarse (quedan $1)');
X(/^(\d+)번째 상대$/,'Opponent $1','$1人目の相手','第$1位对手','Rival $1');X(/^(\d+)명$/,'$1','$1人','$1人','$1');X(/^최고 ([\d,]+)점?$/,'Best $1','最高$1','最高$1','Mejor $1');X(/^점수 ([\d,]+) · 최고 ([\d,]+)$/,'Score $1 · Best $2','スコア$1 · 最高$2','得分$1 · 最高$2','Puntos $1 · Mejor $2');X(/^보너스 ([\d,]+)점$/,'Bonus $1 pts','ボーナス$1点','奖励$1分','Bonus: $1 pts');X(/^([\d,]+)점$/,'$1 pts','$1点','$1分','$1 pts');
X(/^(.+?) \+(\d+), (.+?) \+(\d+)$/,'$1 +$2, $3 +$4','$1 +$2、$3 +$4','$1 +$2，$3 +$4','$1 +$2, $3 +$4');
X(/^(\d+)시즌 (\d부 리그) (\d+)위 우승$/,'Season $1: $2, champion','$1季 $2 優勝','第$1赛季 $2 冠军','T$1: $2, campeón');X(/^(\d+)시즌 (\d부 리그) (\d+)위 승격$/,'Season $1: $2, place $3, promoted','$1季 $2 $3位 昇格','第$1赛季 $2 第$3名 升级','T$1: $2, puesto $3, asciende');X(/^(\d+)시즌 (\d부 리그) (\d+)위 강등$/,'Season $1: $2, place $3, relegated','$1季 $2 $3位 降格','第$1赛季 $2 第$3名 降级','T$1: $2, puesto $3, desciende');X(/^(\d+)시즌 (\d부 리그) (\d+)위$/,'Season $1: $2, place $3','$1季 $2 $3位','第$1赛季 $2 第$3名','T$1: $2, puesto $3');
X(/^(\d+)번째 시즌 결과$/,'Season $1 Results','シーズン$1の結果','第$1赛季结果','Resultado, temporada $1');X(/^(\d+)번째 시즌$/,'Season $1','シーズン$1','第$1赛季','Temporada $1');X(/^(\d+)주차 \/ 7주$/,'Week $1 of 7','第$1週 / 全7週','第$1周 / 共7周','Semana $1 de 7');X(/^(\d부 리그) (\d+)주차$/,'$1, week $2','$1 第$2週','$1 第$2周','$1, semana $2');X(/^(\d부 리그) 순위표$/,'$1 Table','$1 順位表','$1 积分榜','Tabla de $1');X(/^(\d부 리그) 승격!$/,'Up to $1!','$1へ昇格！','升入$1！','¡Subes a $1!');X(/^(\d부 리그) 강등$/,'Down to $1','$1へ降格','降入$1','Bajas a $1');X(/^(\d부 리그) (\d+)위\.?$/,'$1, place $2','$1 $2位','$1 第$2名','$1, puesto $2');
X(/^(\d+)승 (\d+)패 (\d+)무 (\d+)KO$/,'$1W $2L $3D $4KO','$1勝$2敗$3分 $4KO','$1胜$2负$3平 $4KO','$1V $2D $3E $4KO');X(/^(\d+)승 (\d+)패 (\d+)KO$/,'$1W $2L $3KO','$1勝$2敗 $3KO','$1胜$2负 $3KO','$1V $2D $3KO');X(/^우승 (\d+)회$/,'$1 titles','優勝$1回','$1次夺冠','$1 títulos');X(/^종합 (\d+)$/,'Overall $1','総合$1','综合$1','Total $1');
X(/^(\d+) \/ (\d+) 회$/,'Round $1 / $2','$1 / $2 回','$1 / $2 回合','Asalto $1 / $2');X(/^(\d+)회 종료$/,'End of Round $1','$1回終了','第$1回合结束','Fin del asalto $1');X(/^다운 (\d+)회$/,'Down $1x','ダウン$1回','倒地$1次','Caídas: $1');X(/^(\d+)회$/,'Round $1','$1回','第$1回合','Asalto $1');X(/^(\d+)초$/,'$1 s','$1秒','$1秒','$1 s');X(/^(\d+)번$/,'No. $1','$1番','$1号','N.º $1');X(/^(.+?) 승리$/,'$1 wins','$1の勝ち','$1获胜','Gana $1');X(/^(.+?) 대 (.+)$/,'$1 vs $2','$1 対 $2','$1 对 $2','$1 contra $2');X(/^(홍코너|청코너), (.+)$/,'$1, $2','$1、$2','$1，$2','$1, $2');
X(/^이 기기에서는 게임을 시작하지 못했습니다\. (.*)$/,'The game could not start on this device. $1','この端末ではゲームを開始できませんでした。$1','此设备无法启动游戏。$1','El juego no pudo iniciarse en este equipo. $1');
const KO=/[가-힣]/,miss=new Set();
function one(s,L){if(!KO.test(s))return s;if(D[s])return D[s][L];for(const[r,o]of RX){const m=r.exec(s);if(m)return o[L].replace(/\$(\d)/g,(_,n)=>tr(m[n]||'')).trim()}return null}
function tr(s){const L=LANGS.indexOf(api.lang)-1;if(L<0||!s||!KO.test(s))return s;const a=s.match(/^\s*/)[0],b=s.match(/\s*$/)[0],t=s.trim();let r=one(t,L);
  if(r===null)for(const sep of[' · ',' / ',': ','. ']){if(t.includes(sep)){const p=t.split(sep);r=p.map((x,i)=>{const e=sep==='. '&&i===p.length-1&&x.endsWith('.')?'.':'';const y=e?x.slice(0,-1):x;const q=one(x,L);return q!==null?q:tr(y)+e}).join(sep);break}}
  if(r===null&&t.endsWith('.')){const q=one(t.slice(0,-1),L);if(q!==null)r=q+(L===1||L===2?'。':'.')}
  if(r===null){miss.add(t);r=t}return a+r+b}
function walk(n){if(n.nodeType===3){if(KO.test(n.data)){const t=tr(n.data);if(t!==n.data)n.data=t}}else if(n.nodeType===1&&!n.hasAttribute('data-raw')&&n.tagName!=='SCRIPT'&&n.tagName!=='STYLE')for(const c of[...n.childNodes])walk(c)}
const api={LANGS,NAMES,VOICE,lang:'ko',tr,miss,D,start(){new MutationObserver(l=>{if(api.lang==='ko')return;for(const m of l){if(m.type==='characterData')m.target.parentElement&&!m.target.parentElement.closest('[data-raw]')&&walk(m.target);else m.addedNodes.forEach(n=>{const p=n.nodeType===1?n:n.parentElement;if(!p||!p.closest('[data-raw]'))walk(n)})}}).observe(document.body,{childList:true,subtree:true,characterData:true})},
  set(l){api.lang=LANGS.includes(l)?l:'en';document.documentElement.lang=api.lang;document.title=api.lang==='ko'?'한 방':'한 방 · '+tr('한 방')},guess(){const n=(navigator.language||'en').slice(0,2).toLowerCase();return LANGS.includes(n)?n:'en'}};
return api})();
