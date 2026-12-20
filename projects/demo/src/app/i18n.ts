export type Messages = Record<string, string>;

/**
 * Fictional brand "Kettle & Cloud". Three namespaces: common, landing, shop.
 * Languages: en, fr, es, jp (Japanese), ch (Chinese), pl.
 * Deliberate QA issues:
 * - `landing.promo` is missing in Spanish (Missing or Fallback, and the missing-key marker).
 * - `landing.greeting` in French has no `{name}` placeholder (Placeholders).
 * - `landing.f4Title` in French is the same text as English (Untranslated?).
 */
export const messages: Record<string, Record<string, Messages>> = {
  common: {
    en: {
      brand: 'Kettle & Cloud',
      navStory: 'Our story',
      navFeatures: 'Why us',
      navShop: 'Shop',
      language: 'Language',
      howTo: 'How to try it',
      howToBody:
        'Open the floating dev tools button, switch to Edit, then click any outlined text to change its translation. Save writes to an in-memory store, so a page reload resets everything.',
      footerTagline:
        'Small-batch coffee, roasted every Monday and shipped before the weekend. We pay farmers well above market price, we publish where every bean comes from, and we plant a tree for every box that leaves our roastery.',
      footerRights: 'All rights reserved. Kettle & Cloud is a fictional brand used for this demo.',
    },
    fr: {
      brand: 'Kettle & Cloud',
      navStory: 'Notre histoire',
      navFeatures: 'Pourquoi nous',
      navShop: 'Boutique',
      language: 'Langue',
      howTo: 'Comment essayer',
      howToBody:
        "Ouvrez le bouton flottant des outils de développement, passez en mode Édition, puis cliquez sur un texte entouré pour modifier sa traduction. L'enregistrement se fait en mémoire : un rechargement de la page remet tout à zéro.",
      footerTagline:
        "Du café en petites quantités, torréfié chaque lundi et expédié avant le week-end. Nous payons nos producteurs bien au-dessus du prix du marché, nous publions l'origine de chaque grain et nous plantons un arbre pour chaque colis qui quitte notre torréfaction.",
      footerRights:
        'Tous droits réservés. Kettle & Cloud est une marque fictive utilisée pour cette démo.',
    },
    es: {
      brand: 'Kettle & Cloud',
      navStory: 'Nuestra historia',
      navFeatures: 'Por qué nosotros',
      navShop: 'Tienda',
      language: 'Idioma',
      howTo: 'Cómo probarlo',
      howToBody:
        'Abre el botón flotante de herramientas, cambia a Editar y haz clic en cualquier texto resaltado para modificar su traducción. Guardar escribe en memoria, así que al recargar la página todo vuelve a empezar.',
      footerTagline:
        'Café de lotes pequeños, tostado cada lunes y enviado antes del fin de semana. Pagamos a los agricultores muy por encima del precio de mercado, publicamos el origen de cada grano y plantamos un árbol por cada caja que sale de nuestra tostadora.',
      footerRights:
        'Todos los derechos reservados. Kettle & Cloud es una marca ficticia usada en esta demo.',
    },
    jp: {
      brand: 'Kettle & Cloud',
      navStory: '私たちのストーリー',
      navFeatures: '選ばれる理由',
      navShop: 'ショップ',
      language: '言語',
      howTo: '試してみる',
      howToBody:
        'フローティングの開発ツールボタンを開き、「編集」に切り替えてから、枠で囲まれたテキストをクリックすると翻訳を変更できます。保存はメモリ内のストアに書き込まれるため、ページを再読み込みするとすべてリセットされます。',
      footerTagline:
        '小ロットで焙煎するコーヒーです。毎週月曜日に焙煎し、週末までに発送します。農家には市場価格をはるかに上回る対価を支払い、すべての豆の産地を公開し、焙煎所から出荷される箱ごとに木を1本植えています。',
      footerRights: '全著作権所有。Kettle & Cloud は、このデモで使用している架空のブランドです。',
    },
    ch: {
      brand: 'Kettle & Cloud',
      navStory: '我们的故事',
      navFeatures: '为什么选择我们',
      navShop: '商店',
      language: '语言',
      howTo: '如何体验',
      howToBody:
        '打开悬浮的开发工具按钮，切换到“编辑”，然后点击任意带轮廓的文字即可修改其翻译。保存会写入内存中的存储，因此刷新页面后所有内容都会重置。',
      footerTagline:
        '小批量烘焙的咖啡，每周一烘焙，周末前发货。我们向农户支付远高于市场的价格，公开每颗咖啡豆的产地，并且每从我们的烘焙坊寄出一个箱子，就种下一棵树。',
      footerRights: '版权所有。Kettle & Cloud 是用于本演示的虚构品牌。',
    },
    pl: {
      brand: 'Kettle & Cloud',
      navStory: 'Nasza historia',
      navFeatures: 'Dlaczego my',
      navShop: 'Sklep',
      language: 'Język',
      howTo: 'Jak to wypróbować',
      howToBody:
        'Otwórz pływający przycisk narzędzi deweloperskich, przełącz na Edycję, a następnie kliknij dowolny tekst z obrysem, aby zmienić jego tłumaczenie. Zapis trafia do magazynu w pamięci, więc przeładowanie strony zeruje wszystko.',
      footerTagline:
        'Kawa z małych partii, palona w każdy poniedziałek i wysyłana przed weekendem. Płacimy rolnikom znacznie powyżej cen rynkowych, publikujemy pochodzenie każdego ziarna i sadzimy drzewo za każde pudełko, które opuszcza naszą palarnię.',
      footerRights:
        'Wszelkie prawa zastrzeżone. Kettle & Cloud to fikcyjna marka użyta w tej demonstracji.',
    },
  },
  landing: {
    en: {
      eyebrow: 'Roasted this Monday',
      title: 'Coffee that tastes like the morning you wanted',
      subtitle:
        'We roast in tiny batches so every bag arrives fresh, balanced and full of character. Pick a bag, brew it your way, and taste the difference a few days of freshness makes. No subscriptions you cannot pause, no blends you cannot trace.',
      greeting: 'Good morning, {name}. Your next box ships on Friday.',
      promo: 'Free shipping on your first box with the code CLOUD9.',
      cta: 'Shop the roast',
      featuresTitle: 'Why people stay with us',
      f1Title: 'Fresh by design',
      f1Body:
        'Every order is roasted after you place it, never before. Beans leave our roastery within 48 hours, sealed with a one-way valve so the aroma stays in the bag and not in the warehouse.',
      f2Title: 'Traceable origins',
      f2Body:
        'Each bag lists the farm, the altitude, the harvest date and the price we paid. If a producer has a bad year, we say so, and we still buy their crop at a fair price.',
      f3Title: 'Flexible boxes',
      f3Body:
        'Skip a month, swap a roast or pause everything while you travel. Changes take one click, and we never ask you to call anybody or write a long cancellation email.',
      f4Title: 'Carbon aware',
      f4Body:
        'We ship in compostable mailers, roast with heat recovery and offset what we cannot avoid. A full report is published every January so you can check our numbers yourself.',
      storyTitle: 'Our story',
      storyBody:
        'Kettle & Cloud started on a balcony with a second-hand roaster and a stubborn idea: coffee should taste different every season, because every season is different. Ten years later we are still a team of eleven. We still cup every lot ourselves, we still answer every message, and we still believe that a good cup is the cheapest holiday you can take before nine in the morning.',
    },
    fr: {
      eyebrow: 'Torréfié ce lundi',
      title: 'Un café qui a le goût du matin dont vous rêviez',
      subtitle:
        "Nous torréfions en toutes petites quantités pour que chaque sachet arrive frais, équilibré et plein de caractère. Choisissez un sachet, préparez-le à votre façon et goûtez la différence que font quelques jours de fraîcheur. Pas d'abonnement impossible à suspendre, pas de mélange sans origine connue.",
      greeting: 'Bonjour. Votre prochain colis part vendredi.',
      promo: 'Livraison offerte sur votre premier colis avec le code CLOUD9.',
      cta: 'Découvrir la torréfaction',
      featuresTitle: 'Pourquoi nos clients restent',
      f1Title: 'Frais par conception',
      f1Body:
        "Chaque commande est torréfiée après avoir été passée, jamais avant. Les grains quittent notre atelier en moins de 48 heures, scellés avec une valve unidirectionnelle pour que l'arôme reste dans le sachet et non dans l'entrepôt.",
      f2Title: 'Origines traçables',
      f2Body:
        "Chaque sachet indique la ferme, l'altitude, la date de récolte et le prix que nous avons payé. Si un producteur a une mauvaise année, nous le disons, et nous achetons quand même sa récolte à un prix juste.",
      f3Title: 'Colis flexibles',
      f3Body:
        "Sautez un mois, changez de torréfaction ou mettez tout en pause pendant vos voyages. Chaque changement se fait en un clic, et nous ne vous demandons jamais d'appeler quelqu'un ni d'écrire un long courriel de résiliation.",
      f4Title: 'Carbon aware',
      f4Body:
        'Nous expédions dans des emballages compostables, torréfions avec récupération de chaleur et compensons ce que nous ne pouvons pas éviter. Un rapport complet est publié chaque janvier pour que vous puissiez vérifier nos chiffres.',
      storyTitle: 'Notre histoire',
      storyBody:
        "Kettle & Cloud est né sur un balcon, avec une torréfacteuse d'occasion et une idée têtue : le café devrait avoir un goût différent à chaque saison, car chaque saison est différente. Dix ans plus tard, nous sommes toujours une équipe de onze personnes. Nous dégustons encore chaque lot nous-mêmes, nous répondons encore à chaque message et nous croyons toujours qu'une bonne tasse est le voyage le moins cher avant neuf heures du matin.",
    },
    es: {
      eyebrow: 'Tostado este lunes',
      title: 'Café que sabe a la mañana que querías',
      subtitle:
        'Tostamos en lotes diminutos para que cada bolsa llegue fresca, equilibrada y llena de carácter. Elige una bolsa, prepárala a tu manera y descubre la diferencia que marcan unos pocos días de frescura. Sin suscripciones imposibles de pausar y sin mezclas sin origen conocido.',
      greeting: 'Buenos días, {name}. Tu próxima caja sale el viernes.',
      cta: 'Ver el tueste',
      featuresTitle: 'Por qué nuestros clientes se quedan',
      f1Title: 'Fresco por diseño',
      f1Body:
        'Cada pedido se tuesta después de hacerlo, nunca antes. Los granos salen de nuestra tostadora en menos de 48 horas, sellados con una válvula unidireccional para que el aroma se quede en la bolsa y no en el almacén.',
      f2Title: 'Orígenes trazables',
      f2Body:
        'Cada bolsa indica la finca, la altitud, la fecha de cosecha y el precio que pagamos. Si un productor tiene un mal año, lo decimos, y aun así le compramos la cosecha a un precio justo.',
      f3Title: 'Cajas flexibles',
      f3Body:
        'Salta un mes, cambia de tueste o pausa todo mientras viajas. Cada cambio se hace con un clic y nunca te pedimos que llames a nadie ni que escribas un largo correo de cancelación.',
      f4Title: 'Atentos al carbono',
      f4Body:
        'Enviamos en sobres compostables, tostamos con recuperación de calor y compensamos lo que no podemos evitar. Cada enero publicamos un informe completo para que puedas comprobar nuestras cifras.',
      storyTitle: 'Nuestra historia',
      storyBody:
        'Kettle & Cloud nació en un balcón, con una tostadora de segunda mano y una idea terca: el café debería saber distinto en cada estación, porque cada estación es distinta. Diez años después seguimos siendo un equipo de once personas. Seguimos catando cada lote nosotros mismos, seguimos respondiendo cada mensaje y seguimos creyendo que una buena taza es el viaje más barato antes de las nueve de la mañana.',
    },
    jp: {
      eyebrow: '今週月曜日に焙煎',
      title: '思い描いていた朝の味わいのコーヒー',
      subtitle:
        '小さなロットで焙煎するので、どの袋も新鮮で、バランスがよく、個性にあふれた状態でお届けします。袋を選び、お好みの方法で淹れて、数日の鮮度がもたらす違いを味わってください。一時停止できない定期購入も、産地をたどれないブレンドもありません。',
      greeting: 'おはようございます、{name}さん。次のお届けは金曜日に発送されます。',
      promo: '初めての箱なら、コード CLOUD9 で送料無料です。',
      cta: '焙煎豆を見る',
      featuresTitle: 'お客さまに選ばれ続ける理由',
      f1Title: '設計段階から新鮮',
      f1Body:
        '焙煎はご注文をいただいてから行うため、事前に焙煎することはありません。豆は48時間以内に焙煎所を出発し、一方向バルブで密封されるので、香りは倉庫ではなく袋の中に残ります。',
      f2Title: '追跡できる産地',
      f2Body:
        '各袋には、農園、標高、収穫日、そして私たちが支払った価格を記載しています。生産者が不作の年を迎えたときは正直にお伝えし、それでも公正な価格で収穫を買い取ります。',
      f3Title: '柔軟な定期便',
      f3Body:
        '1か月お休みしたり、焙煎の種類を変えたり、旅行中はすべて一時停止したりできます。変更はワンクリックで完了し、電話をかけたり長い解約メールを書いたりする必要は一切ありません。',
      f4Title: '環境に配慮',
      f4Body:
        '堆肥化可能な封筒で発送し、熱回収を使って焙煎し、避けられない排出はオフセットしています。数字をご自身で確かめられるよう、毎年1月に詳細なレポートを公開しています。',
      storyTitle: '私たちのストーリー',
      storyBody:
        'Kettle & Cloud は、中古の焙煎機と、ひとつの頑固な考えから、ベランダで始まりました。季節が違えばコーヒーの味も違うべきだ、季節そのものが毎回違うのだから、という考えです。10年たった今も、私たちは11人のチームです。今でも一つひとつのロットを自分たちで味見し、すべてのメッセージに返信し、朝9時前に飲む一杯のおいしいコーヒーこそ、いちばん手軽な小旅行だと信じています。',
    },
    ch: {
      eyebrow: '本周一烘焙',
      title: '咖啡的味道，正是你想要的清晨',
      subtitle:
        '我们以小批量烘焙，让每一袋咖啡都新鲜、均衡、充满个性。选一袋，用你喜欢的方式冲泡，感受几天新鲜度带来的不同。没有无法暂停的订阅，也没有无法追溯来源的拼配。',
      greeting: '早上好，{name}。你的下一个箱子将于周五发货。',
      promo: '首次购买即可使用代码 CLOUD9 享受免运费。',
      cta: '选购烘焙咖啡',
      featuresTitle: '客户为何愿意长期陪伴我们',
      f1Title: '设计上就求新鲜',
      f1Body:
        '每笔订单都在下单后才烘焙，绝不提前烘焙。咖啡豆在48小时内离开烘焙坊，并采用单向阀密封，让香气留在袋中，而不是留在仓库里。',
      f2Title: '可追溯的产地',
      f2Body:
        '每袋咖啡都标注农场、海拔、采收日期以及我们支付的价格。如果某位生产者遇到歉收之年，我们会如实说明，并依然以公道的价格收购其作物。',
      f3Title: '灵活的订阅箱',
      f3Body:
        '可以跳过一个月、更换烘焙风味，或在旅行期间全部暂停。修改只需一次点击，我们从不要求你打电话给任何人，也不需要你写一封冗长的取消邮件。',
      f4Title: '关注碳排放',
      f4Body:
        '我们使用可堆肥的包装袋发货，借助热能回收进行烘焙，并对无法避免的排放进行碳抵消。每年一月，我们都会发布完整报告，方便你自行核对数据。',
      storyTitle: '我们的故事',
      storyBody:
        'Kettle & Cloud 始于一个阳台、一台二手烘焙机，以及一个执着的想法：咖啡的味道应该随季节而变，因为每个季节本就不同。十年过去，我们依然是一个十一人的团队。我们仍然亲自品鉴每一批咖啡，仍然回复每一条留言，也依然相信，早上九点前的一杯好咖啡，是你能享受到的最划算的一次小旅行。',
    },
    pl: {
      eyebrow: 'Palone w ten poniedziałek',
      title: 'Kawa o smaku poranka, jakiego pragniesz',
      subtitle:
        'Palimy w malutkich partiach, aby każda paczka docierała świeża, zrównoważona i pełna charakteru. Wybierz paczkę, zaparz ją po swojemu i przekonaj się, jaką różnicę robi kilka dni świeżości. Bez subskrypcji, których nie da się wstrzymać, i bez mieszanek, których nie da się prześledzić.',
      greeting: 'Dzień dobry, {name}. Twoja następna paczka zostanie wysłana w piątek.',
      promo: 'Darmowa dostawa przy pierwszej paczce z kodem CLOUD9.',
      cta: 'Kup świeżo paloną kawę',
      featuresTitle: 'Dlaczego ludzie zostają z nami',
      f1Title: 'Świeżość z założenia',
      f1Body:
        'Każde zamówienie jest palone po jego złożeniu, nigdy wcześniej. Ziarna opuszczają naszą palarnię w ciągu 48 godzin, zapieczętowane jednokierunkowym zaworem, dzięki czemu aromat zostaje w paczce, a nie w magazynie.',
      f2Title: 'Pochodzenie, które można prześledzić',
      f2Body:
        'Na każdej paczce podajemy farmę, wysokość, datę zbioru i cenę, jaką zapłaciliśmy. Jeśli producent ma zły rok, mówimy o tym otwarcie, a mimo to kupujemy jego plon po uczciwej cenie.',
      f3Title: 'Elastyczne pudełka',
      f3Body:
        'Pomiń miesiąc, zmień palenie albo wstrzymaj wszystko na czas podróży. Zmiany zajmują jedno kliknięcie, a my nigdy nie prosimy, byś do kogokolwiek dzwonił lub pisał długiego maila z rezygnacją.',
      f4Title: 'Świadomi klimatu',
      f4Body:
        'Wysyłamy w kompostowalnych kopertach, palimy z odzyskiem ciepła i kompensujemy to, czego nie da się uniknąć. Pełny raport publikujemy każdego stycznia, abyś sam mógł sprawdzić nasze dane.',
      storyTitle: 'Nasza historia',
      storyBody:
        'Kettle & Cloud zaczęło się na balkonie, od używanej palarki i upartego przekonania: kawa powinna smakować inaczej w każdej porze roku, bo każda pora roku jest inna. Dziesięć lat później wciąż jesteśmy zespołem jedenastu osób. Nadal sami degustujemy każdą partię, nadal odpowiadamy na każdą wiadomość i nadal wierzymy, że dobra filiżanka to najtańszy urlop, jaki można wziąć przed dziewiątą rano.',
    },
  },
  shop: {
    en: {
      title: 'Pick your bags',
      intro:
        'All bags are 250 g and roasted to order. Prices include tax, and shipping is free from three bags. You can change the quantity at any time before Friday morning, when the roaster fires up and your order becomes a real thing.',
      bag1Name: 'Morning Kettle',
      bag1Notes: 'Chocolate, toasted hazelnut and a gentle orange finish.',
      bag2Name: 'Slow Cloud',
      bag2Notes: 'Soft stone fruit, honey and a long, tea-like sweetness.',
      bag3Name: 'Night Ember',
      bag3Notes: 'Dark cocoa, molasses and a hint of smoke. Great with milk.',
      price: '{price} per bag',
      add: 'Add to cart',
      remove: 'Remove one',
      items: '{count, plural, one {# bag in your cart} other {# bags in your cart}}',
      total: 'Total: {total}',
      shippingNote:
        'Orders of three bags or more ship for free. Smaller orders cost a flat 4 euros, which covers the compostable mailer and the courier. If something arrives damaged, send us a photo and we will roast a replacement the following Monday, no questions asked.',
    },
    fr: {
      title: 'Choisissez vos sachets',
      intro:
        "Tous les sachets font 250 g et sont torréfiés à la commande. Les prix incluent les taxes et la livraison est offerte à partir de trois sachets. Vous pouvez modifier la quantité jusqu'à vendredi matin, quand la torréfacteuse démarre et que votre commande devient bien réelle.",
      bag1Name: 'Bouilloire du matin',
      bag1Notes: "Chocolat, noisette grillée et une douce finale d'orange.",
      bag2Name: 'Nuage lent',
      bag2Notes: 'Fruits à noyau délicats, miel et une longue douceur de thé.',
      bag3Name: 'Braise de nuit',
      bag3Notes: 'Cacao noir, mélasse et une pointe de fumée. Excellent avec du lait.',
      price: '{price} le sachet',
      add: 'Ajouter au panier',
      remove: 'Retirer un',
      items:
        '{count, plural, one {# sachet dans votre panier} other {# sachets dans votre panier}}',
      total: 'Total : {total}',
      shippingNote:
        "Les commandes de trois sachets ou plus sont livrées gratuitement. Les plus petites coûtent 4 euros forfaitaires, ce qui couvre l'emballage compostable et le transporteur. Si un colis arrive abîmé, envoyez-nous une photo et nous torréfierons un remplacement le lundi suivant, sans poser de questions.",
    },
    es: {
      title: 'Elige tus bolsas',
      intro:
        'Todas las bolsas son de 250 g y se tuestan por encargo. Los precios incluyen impuestos y el envío es gratis a partir de tres bolsas. Puedes cambiar la cantidad hasta el viernes por la mañana, cuando la tostadora se enciende y tu pedido se vuelve real.',
      bag1Name: 'Tetera de la mañana',
      bag1Notes: 'Chocolate, avellana tostada y un suave final de naranja.',
      bag2Name: 'Nube lenta',
      bag2Notes: 'Fruta de hueso suave, miel y una dulzura larga, como de té.',
      bag3Name: 'Brasa nocturna',
      bag3Notes: 'Cacao oscuro, melaza y un toque de humo. Ideal con leche.',
      price: '{price} por bolsa',
      add: 'Añadir al carrito',
      remove: 'Quitar una',
      items: '{count, plural, one {# bolsa en tu carrito} other {# bolsas en tu carrito}}',
      total: 'Total: {total}',
      shippingNote:
        'Los pedidos de tres bolsas o más se envían gratis. Los más pequeños cuestan 4 euros fijos, que cubren el sobre compostable y el mensajero. Si algo llega dañado, envíanos una foto y tostaremos un reemplazo el lunes siguiente, sin preguntas.',
    },
    jp: {
      title: '袋を選んでください',
      intro:
        'すべての袋は250gで、注文を受けてから焙煎します。価格は税込みで、3袋以上のご注文は送料無料です。焙煎機が動き出し、注文が本当の意味で確定する金曜日の朝までは、いつでも数量を変更できます。',
      bag1Name: 'モーニング・ケトル',
      bag1Notes: 'チョコレート、ローストしたヘーゼルナッツ、やさしいオレンジの余韻。',
      bag2Name: 'スロー・クラウド',
      bag2Notes: '柔らかな核果、はちみつ、そして紅茶のように長く続く甘み。',
      bag3Name: 'ナイト・エンバー',
      bag3Notes: 'ダークココア、黒糖蜜、ほのかなスモーク香。ミルクにもよく合います。',
      price: '1袋 {price}',
      add: 'カートに入れる',
      remove: '1袋減らす',
      items: '{count, plural, other {カートに#袋}}',
      total: '合計: {total}',
      shippingNote:
        '3袋以上のご注文は送料無料です。少量のご注文は一律4ユーロで、堆肥化可能な封筒と配送料をまかないます。商品が破損して届いた場合は写真をお送りください。次の月曜日に、理由をお尋ねすることなく代わりの商品を焙煎してお届けします。',
    },
    ch: {
      title: '选择你的咖啡袋',
      intro:
        '所有咖啡袋均为250克，接单后才烘焙。价格含税，购买三袋或以上即可免运费。在周五早上烘焙机启动、订单真正生效之前，你随时都可以修改数量。',
      bag1Name: '晨间水壶',
      bag1Notes: '巧克力、烤榛果，以及温和的橙香收尾。',
      bag2Name: '慢云',
      bag2Notes: '柔和的核果、蜂蜜，以及悠长如茶般的甜味。',
      bag3Name: '夜烬',
      bag3Notes: '黑可可、糖蜜，带一丝烟熏感。与牛奶很搭。',
      price: '每袋 {price}',
      add: '加入购物车',
      remove: '减少一袋',
      items: '{count, plural, other {购物车中有 # 袋咖啡}}',
      total: '总计：{total}',
      shippingNote:
        '购买三袋或以上可享免运费。少量订单统一收取4欧元，用于覆盖可堆肥包装袋和快递费用。如果商品破损送达，请发送照片给我们，我们会在下一个周一为你重新烘焙一份，无需任何理由。',
    },
    pl: {
      title: 'Wybierz swoje paczki',
      intro:
        'Wszystkie paczki mają 250 g i są palone na zamówienie. Ceny zawierają podatek, a dostawa jest bezpłatna od trzech paczek. Ilość możesz zmienić w dowolnym momencie do piątku rano, kiedy palarnia rusza i twoje zamówienie staje się prawdziwe.',
      bag1Name: 'Poranny Czajnik',
      bag1Notes: 'Czekolada, prażony orzech laskowy i delikatne pomarańczowe wykończenie.',
      bag2Name: 'Powolna Chmura',
      bag2Notes: 'Miękkie owoce pestkowe, miód i długa, herbaciana słodycz.',
      bag3Name: 'Nocny Żar',
      bag3Notes: 'Gorzkie kakao, melasa i odrobina dymu. Świetnie smakuje z mlekiem.',
      price: '{price} za paczkę',
      add: 'Dodaj do koszyka',
      remove: 'Usuń jedną',
      items:
        '{count, plural, one {# paczka w koszyku} few {# paczki w koszyku} many {# paczek w koszyku} other {# paczki w koszyku}}',
      total: 'Razem: {total}',
      shippingNote:
        'Zamówienia z co najmniej trzema paczkami są wysyłane bezpłatnie. Mniejsze zamówienia kosztują stałe 4 euro, co pokrywa kompostowalną kopertę i kuriera. Jeśli coś dotrze uszkodzone, prześlij nam zdjęcie, a w następny poniedziałek przygotujemy zamiennik, bez zbędnych pytań.',
    },
  },
};
