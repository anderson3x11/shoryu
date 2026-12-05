import type { Locale } from '@/lib/i18n/locales'

type Translated = Record<string, { title: string; items: string[] }>

/** Changelog translations, keyed by version. English lives in changelog.ts; a missing entry falls back to it. */
export const CHANGELOG_I18N: Partial<Record<Locale, Translated>> = {
  ja: {
    '1.3.0.1': {
      title: '修正：対戦履歴',
      items: [
        'プレイヤープロフィールの「最近の対戦」タブで、対戦履歴の代わりにエラーが表示される問題を修正',
      ],
    },
    '1.3': {
      title: 'Shoryudle',
      items: [
        'StreetdleはShoryudleに生まれ変わりました。新デザインで、毎日4つのゲームが遊べます',
        'クラシック：これまでと同じ日替わりキャラクター。ヒントが見やすくなり、過去のプレイ記録も引き継がれます',
        'スプラッシュアート：イラストの拡大画像からキャラクターを当てよう。外すたびにズームアウトします',
        'シルエット：誰の必殺技かを当てよう。外すたびにヒントが解放されます',
        'フレームデータ：5つの技のフレームデータを見て、正しい技を選ぼう',
        '結果をシェア、モードごとの連勝記録と統計、成績に残らないランダム問題での練習モード',
        '変更履歴が日本語とポルトガル語に対応しました',
      ],
    },
    '1.2.1': {
      title: '配信対応',
      items: [
        '新しい配信用スコアボード：名前、チームタグ、国旗や国コード、スコア、ラウンドを設定し、リンクをOBSのブラウザソースに追加するだけ。スコアはコントロールページからリアルタイムで反映されます',
        '新しいTop 8画像メーカー：大会情報、上位8人のキャラクターと国旗を入力すると、そのまま投稿できる1920x1080の画像をダウンロードできます',
        '長い名前、タグ、大会名は途中で切れずに縮小して収まるようになりました',
        'トップバーに新しい「オーバーレイ」メニュー：スコアボードとTop 8画像へ',
        '国の選択欄で国名やコードを入力して検索できるようになりました',
      ],
    },
    '1.2.0.1': {
      title: '修正：最新のライバル',
      items: [
        'ライバルは過去90日間のランクマッチを対象にするようになり、今戦っている相手が表示され、「不明」な対戦相手は出なくなりました',
      ],
    },
    '1.2': {
      title: 'ヘッド・トゥ・ヘッド',
      items: [
        '全ての技にフレームメーター：発生、持続、硬直がゲーム内メーターのように一目でわかります',
        '各技のフレームデータが充実：ヒット硬直、ガード硬直、ヒット確認猶予、空中コンボ値、ドライブラッシュやジャストパリィ時の有利、FATのデータより',
        '技が正しい順番に並ぶように：必殺技はバージョンごとにまとめ、通常技は弱から強の順に',
        '判定ボタンが表示内容を示すように（全体判定、1段目、2段目...）、「Move」は「判定を隠す」に変更',
        '更新ボタン横の「更新」時刻が、プロフィールが実際に最後に更新された時刻を表示するように',
        'タブレットや小型ノートPCでトップメニューがはみ出る問題を修正',
        'リンク切れや入力ミスのリンクでも、プレイヤー検索付きの専用ページが表示されるように',
        'プレイヤープロフィールにフェーズ選択：過去のフェーズの勝率、キャラ対、最終ランク、最高MRを振り返れます',
        '新しい比較ページ：2人のプレイヤーを並べて、ランクマッチでの直接対決成績を表示',
        'マスターランキングに絞り込み：キャラクター別、国別',
        'フレームデータ：クイックフィルター（ガード時有利、確定反撃なし、無敵、アーマー）、並べ替え、技メモ内の検索',
        'アルジュンのフレームデータに判定画像を追加',
        '現在のバージョンをフッターに表示',
        '日本語とポルトガル語がサイト全体に対応：プロフィール、キャラクターページ、フレームデータ、統計、大会、ガイド、Streetdle',
        'サイトのデザインに合わせた新しいキャラクター、国、フェーズ、並べ替えの選択欄（キャラクター画像付き）',
        'ランキングは12時間ごとに更新されるスナップショットであることと、その経過時間を表示するように',
        'LP/MRグラフは今フェーズのランクマッチで使ったキャラクターのみを表示し、過去のフェーズに履歴がない場合はその旨を表示',
        'ランキングの大きな順位がキャラクター画像に重なる問題を修正',
      ],
    },
    '1.1.15': {
      title: '判定公開',
      items: [
        'フレームデータをカード形式に刷新、全ての技に判定画像付き',
        'キャラクターページに新しいテクニック動画とタイムスタンプ付きチャプター',
        '更新ボタンで本当に最新データを取得するように、対戦履歴もプロフィールと一緒に更新されます',
      ],
    },
    '1.1.14': {
      title: 'アルジュン参戦',
      items: [
        'アルジュン参戦：キャラクター一覧、統計、キャラ対に追加され、専用ページも登場',
        'Streetdleのロスターにアルジュンを追加',
      ],
    },
    '1.1.13': {
      title: 'ヤスミン参戦',
      items: [
        'ヤスミン参戦：キャラクター一覧、統計、キャラ対に追加され、専用ページも登場',
        'Streetdleのロスターにヤスミンを追加',
      ],
    },
    '1.1.12': {
      title: 'ライバル',
      items: [
        'プレイヤープロフィールに新しい「ライバル」タブ：よく戦う相手、よく勝つ相手、苦手な相手がわかります',
        'プレイヤーデータの読み込みが軽く、少し速くなりました',
      ],
    },
    '1.1.11': {
      title: '新コスチューム',
      items: [
        'サイト全体を一新：格闘ゲームらしいシャープなデザインと、目を引く新しいアクセントカラー',
        '新しい大会バナー：大きな大会がある週はサイト上部でお知らせ',
        'キャラ対セクションを刷新、キャラクターごとの勝率がより見やすく',
        'プロフィールのヘッダーを再デザインし、表示されなかった国旗（モナコなど）を修正',
      ],
    },
    '1.1.10': {
      title: 'メモリーカード',
      items: [
        '対戦履歴をデータベースに保存するように、キャラ対表とLP/MR履歴が訪れるたびに速くなります',
        'LP/MRグラフが固定スケールではなく、実際の範囲に合わせてズームするように',
        'Xで最新情報をフォロー：@shoryuapp',
      ],
    },
    '1.1.9': {
      title: '新ステージ',
      items: [
        'Shoryuの新しいアドレス：shoryu.site',
      ],
    },
    '1.1.8': {
      title: 'ティアリスト',
      items: [
        '新しい統計ページ：リーグ別、操作タイプ別のキャラクター使用率',
        'プレイヤープロフィールにキャラクターごとの勝敗と勝率を表示',
        'Streetdle：アーキタイプを見直し（胴着、ラッシュ、ゾーナー、投げキャラ、差し合い）、一部のキャラクターは2つのアーキタイプを持つように',
      ],
    },
    '1.1.7': {
      title: '修正',
      items: [
        'イングリッドのページに情報を追加し始めました',
        'Streetdleのデータの問題をいくつか修正',
      ],
    },
    '1.1.6': {
      title: 'パッチノート',
      items: [
        'この変更履歴ページを追加、新機能がいつでもわかります',
        'Aboutページを追加',
      ],
    },
    '1.1.5': {
      title: 'セッションモード',
      items: [
        '対戦履歴に各ランクマッチ後のLPまたはMRの増減を表示',
        '対戦履歴をキャラクターで正しく絞り込めるように',
        'リプレイIDがクリック可能に、クリックですぐコピー',
        '新機能：セッション表示、直近のランクマッチのセッションをひとまとめに',
      ],
    },
    '1.1.4': {
      title: 'Streetdle',
      items: [
        '新しいミニゲーム：Streetdle！シリーズ全体の72キャラクターから、日替わりのキャラクターを当てよう',
        'イングリッドをサイト全体に追加',
      ],
    },
    '1.1.3': {
      title: 'スカウティングレポート',
      items: [
        'プレイヤー検索にページ送り付きの検索結果ページを追加',
        'プロページ公開！プロプレイヤーとコンテンツクリエイターを閲覧できます',
        'プレイヤープロフィールの表示をいろいろ修正',
      ],
    },
    '1.1.2': {
      title: 'クイック起き上がり',
      items: [
        '最近検索したプレイヤーがトップページに表示され、すぐにアクセスできるように',
        'キャラクターページにカテゴリ別のテクニック動画を追加',
      ],
    },
    '1.1.1': {
      title: 'ファイト！',
      items: [
        'Shoryu公開！',
        'マスターレートのランキング',
        'Tier 1大会の結果、賞金、選手情報を掲載した大会ページ',
        'プロプレイヤーとコンテンツクリエイターのページ',
      ],
    },
    '1.1.0': {
      title: 'キャラ対の心得',
      items: [
        'キャラ対表：全てのキャラクターの組み合わせでの勝率を確認',
        'LP/MR履歴グラフ：キャラクターごとの成長を時系列で追跡',
      ],
    },
    '1.0': {
      title: 'ラウンド1',
      items: [
        'プレイヤープロフィール公開：ランク、地域、プラットフォーム、キャラクター統計、対戦履歴',
      ],
    },
  },
  'pt-br': {
    '1.3.0.1': {
      title: 'Correção: Histórico de Partidas',
      items: [
        'Corrigida a aba Partidas Recentes nos perfis, que mostrava um erro em vez do histórico de partidas',
      ],
    },
    '1.3': {
      title: 'Shoryudle',
      items: [
        'O Streetdle virou Shoryudle, com visual novo e quatro jogos diários',
        'Clássico: o mesmo personagem do dia de antes, com dicas mais claras e seus jogos anteriores mantidos',
        'Splash Art: adivinhe o lutador por um close da arte dele, que se afasta a cada erro',
        'Silhueta: adivinhe de quem é o golpe especial, com dicas liberadas a cada erro',
        'Frame Data: cinco golpes, leia os frames e escolha o certo',
        'Compartilhe seu resultado, acompanhe suas sequências e estatísticas por modo e treine com desafios aleatórios que não contam',
        'O changelog agora está disponível em japonês e português',
      ],
    },
    '1.2.1': {
      title: 'Na Live',
      items: [
        'Novo placar para stream: defina nomes, tags, bandeiras ou códigos de país, placar e a rodada, depois adicione um link no OBS como fonte de navegador. O placar atualiza ao vivo pela sua página de controle',
        'Novo gerador de imagem de Top 8: dados do evento, o top 8 com personagens e bandeiras, baixado como imagem 1920x1080 pronta para postar',
        'Nomes, tags e títulos de eventos longos diminuem para caber em vez de serem cortados',
        'Novo menu Overlay na barra superior para o placar e a imagem de Top 8',
        'Os seletores de país agora aceitam digitar o nome ou o código do país',
      ],
    },
    '1.2.0.1': {
      title: 'Correção: Rivais Atualizados',
      items: [
        'Os Rivais agora consideram suas partidas ranqueadas dos últimos 90 dias, mostrando quem você enfrenta hoje e sem mais oponentes "Desconhecidos"',
      ],
    },
    '1.2': {
      title: 'Frente a Frente',
      items: [
        'Medidor de frames em todos os golpes: startup, active e recovery num relance, como o medidor do jogo',
        'Mais frame data em cada golpe: hitstun, blockstun, janela de hit confirm, valores de juggle, vantagem em drive rush e perfect parry, graças ao FAT',
        'Os golpes agora seguem uma ordem certa: cada especial com todas as versões juntas, normais do fraco ao forte',
        'Os botões de hitbox agora dizem o que mostram (hitbox completa, hit 1, hit 2...), e "Move" virou "Esconder hitbox"',
        'O horário "Atualizado" ao lado do Refresh agora mostra quando o perfil foi realmente atualizado',
        'Corrigido o menu superior que transbordava em tablets e notebooks pequenos',
        'Um link quebrado ou digitado errado agora leva a uma página própria com busca de jogadores',
        'Seletor de fase nos perfis: reveja qualquer fase passada, com taxas de vitória, matchups, ranks finais e MR máximo',
        'Nova página Comparar: dois jogadores lado a lado, com o histórico de confrontos diretos no ranqueado',
        'Filtros no ranking Master: por personagem e por país',
        'Frame data: filtros rápidos (vantagem no bloqueio, seguro, invencível, armor), ordenação e busca nas notas dos golpes',
        'O frame data do Arjun agora tem imagens de hitbox',
        'A versão atual agora aparece no rodapé',
        'Japonês e português agora cobrem o site inteiro: perfis, páginas de personagens, frame data, estatísticas, torneios, guias e Streetdle',
        'Novos seletores de personagem, país, fase e ordenação no estilo do site, com retratos dos personagens',
        'O ranking agora avisa que é um retrato atualizado a cada 12 horas, e há quanto tempo',
        'O gráfico de LP/MR só oferece os personagens jogados no ranqueado nesta fase, e avisa quando uma fase passada não tem histórico',
        'Corrigidas posições altas do ranking que ficavam por cima dos retratos dos personagens',
      ],
    },
    '1.1.15': {
      title: 'Hitbox Revelada',
      items: [
        'Frame data redesenhado em cartões, com a imagem de hitbox de cada golpe',
        'Novos vídeos de tech e capítulos com marcação de tempo nas páginas de personagens',
        'O botão Refresh agora busca mesmo os dados mais recentes, e o histórico de partidas atualiza junto com o resto do perfil',
      ],
    },
    '1.1.14': {
      title: 'Chegou o Arjun',
      items: [
        'Arjun chegou: aparece na grade de personagens, nas estatísticas e matchups, e tem sua própria página',
        'Arjun adicionado ao elenco do Streetdle',
      ],
    },
    '1.1.13': {
      title: 'Chegou a Yasmine',
      items: [
        'Yasmine chegou: aparece na grade de personagens, nas estatísticas e matchups, e tem sua própria página',
        'Yasmine adicionada ao elenco do Streetdle',
      ],
    },
    '1.1.12': {
      title: 'Rivais',
      items: [
        'Nova aba Rivais nos perfis: veja os oponentes que você mais enfrenta, os que você mais vence e os que mais te dão trabalho',
        'Os dados dos jogadores agora carregam mais leves e um pouco mais rápido por trás dos panos',
      ],
    },
    '1.1.11': {
      title: 'Roupa Nova',
      items: [
        'Visual novo no site inteiro: um estilo de jogo de luta mais afiado com uma nova cor de destaque',
        'Novo banner de torneios: um aviso no topo do site quando há um grande torneio na semana',
        'Seção de matchups reformulada, com taxas de vitória por personagem mais claras e fáceis de ler',
        'Cabeçalho do perfil redesenhado, e corrigidas bandeiras que faltavam (Mônaco e outras)',
      ],
    },
    '1.1.10': {
      title: 'Memory Card',
      items: [
        'Histórico de partidas agora salvo em banco de dados, tabela de matchups e histórico de LP/MR mais rápidos a cada visita',
        'O gráfico de LP/MR agora dá zoom na sua faixa real em vez de uma escala fixa',
        'Acompanhe as novidades no X: @shoryuapp',
      ],
    },
    '1.1.9': {
      title: 'Novo Cenário',
      items: [
        'O Shoryu tem um novo endereço: shoryu.site',
      ],
    },
    '1.1.8': {
      title: 'Tier List',
      items: [
        'Nova página de Estatísticas: taxa de uso dos personagens por liga e tipo de controle',
        'Os perfis agora mostram vitórias, derrotas e taxa de vitória por personagem',
        'Streetdle: arquétipos refeitos (shoto, rushdown, zoner, agarrador, footsies), alguns personagens têm dois arquétipos',
      ],
    },
    '1.1.7': {
      title: 'Correção',
      items: [
        'Começamos a adicionar conteúdo na página da Ingrid',
        'Corrigidos alguns problemas nos dados do Streetdle',
      ],
    },
    '1.1.6': {
      title: 'Patch Notes',
      items: [
        'Adicionada esta página de Changelog para você sempre saber o que há de novo',
        'Adicionada uma página Sobre',
      ],
    },
    '1.1.5': {
      title: 'Modo Sessão',
      items: [
        'O histórico de partidas agora mostra quanto LP ou MR você ganhou ou perdeu após cada partida ranqueada',
        'Agora dá para filtrar direito o histórico de partidas por personagem',
        'Os IDs de replay agora são clicáveis, clique para copiar na hora',
        'Novo: visão de Sessão, reúne sua sessão ranqueada mais recente num só lugar',
      ],
    },
    '1.1.4': {
      title: 'Streetdle',
      items: [
        'Novo minigame: Streetdle! Adivinhe o personagem de SF do dia, entre 72 personagens de toda a série',
        'Ingrid adicionada no site inteiro',
      ],
    },
    '1.1.3': {
      title: 'Relatório de Olheiro',
      items: [
        'A busca de jogadores agora tem uma página de resultados completa com paginação',
        'Página de Pros no ar! Veja jogadores profissionais e criadores de conteúdo',
        'Vários ajustes visuais nos perfis de jogadores',
      ],
    },
    '1.1.2': {
      title: 'Quick Rise',
      items: [
        'Jogadores buscados recentemente agora aparecem na página inicial para acesso rápido',
        'As páginas de personagens agora têm vídeos de tech organizados por categoria',
      ],
    },
    '1.1.1': {
      title: 'Fight!',
      items: [
        'O Shoryu está no ar!',
        'Ranking de Master Rating',
        'Página de torneios com resultados Tier 1, premiações e informações dos jogadores',
        'Página de jogadores profissionais e criadores de conteúdo',
      ],
    },
    '1.1.0': {
      title: 'Mente de Matchup',
      items: [
        'Tabela de matchups: veja sua taxa de vitória em cada combinação de personagens',
        'Gráfico de histórico de LP/MR: acompanhe sua evolução ao longo do tempo por personagem',
      ],
    },
    '1.0': {
      title: 'Round One',
      items: [
        'Perfis de jogadores no ar: rank, região, plataforma, estatísticas por personagem e histórico de partidas',
      ],
    },
  },
}
