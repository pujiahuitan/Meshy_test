/* 67 real-print photos from the Meshy community (maker-taken). [file, zh, en, maker, chapter, w, h, [likes, saves, comments, postPath, [[by, text, zh]]]] */
const MK_WORKS = [
["m128", "南瓜死神", "Pumpkin Grim Reaper", "molder3k", 0, 600, 800, [39, 13, 0, "pumpkin-grim-reaper-cute-halloween-3d-print-01a11f9b-b643-72b7-b307-8eb4d1b25762", []]],
["m899", "镂空霸王龙头骨", "Voronoi T-Rex Skull", "swotaricz", 0, 600, 800, [2, 0, 0, "voronoi-t-rex-skull-01a15f11-62c4-7084-a72c-963c9f4c73e5", []]],
["m47", "德古拉城堡", "Castillo de Drácula", "michellmesa29", 0, 600, 800, [21, 5, 0, "castillo-de-dracula-01a1959a-68fe-70f4-9645-a757f3de5d65", []]],
["m81", "毒蛇骷髅", "Viper Skull", "Dutch", 0, 600, 800, [79, 20, 5, "viper-skull-01a18729-cbd9-76fd-be0f-ea841ccd607d", [["Wild190", "Great model! I just 3D printed it on my FDM printer. You can check out the printed result on my profile under Wild190. Happy Halloween! 🎃👻", "很棒的模型！我刚用 FDM 打印机打出来了，成品发在我的主页上。万圣节快乐！🎃👻"]]]],
["m275", "南瓜小屋", "Spooky Pumpkin House", "Zonique2k", 0, 600, 800, [19, 3, 0, "my-spooky-sweet-pumpkin-house-creation-01a174be-35b7-76a5-8291-81569bf499a3", []]],
["m484", "遗骨圣杯", "Forsaken Bone Chalice", "james.burt1992", 0, 600, 800, [9, 3, 1, "bone-chalice-of-the-forsaken-01a0bf0c-132b-73ec-84c7-678af0fe6bf6", [["Meshy 官方", "Eleven hours well spent for a candy bowl you can bring out every Halloween. The tall stem gives it such a fun silhouette!", "花 11 个小时很值，每年万圣节都能拿出来用的糖果碗。高脚的造型轮廓很有趣！"]]]],
["m36", "骷髅药水瓶", "Skull Potion Bottle", "jonathan.sirard21", 0, 600, 800, [18, 11, 0, "do-not-drink-whatever-is-in-here-01a18ce1-43db-7614-b063-8062e15146f6", []]],
["m650", "烛光怪兽", "Candlemaw Shelf Sitter", "townsendtribe", 0, 600, 800, [0, 0, 0, "candlemaw-shelf-sitter-01a18e9c-d68d-72f9-88a4-164ac2763c6f", []]],
["106-thorns-tavern-meshy-ai-halloween-min", "万圣节微缩", "Halloween miniatures", "Thorns Tavern", 0, 475, 800, null],
["m10", "半人马骑士", "Centaur Knight Miniature", "ruike850624", 1, 600, 800, [79, 3, 1, "successful-custom-centaur-mini-01a0e64b-6846-7097-9960-407427461723", [["Meshy 官方", "The armor patterns and flowing fabric came through beautifully at tabletop scale. There’s a lot to discover in this little scene!", "盔甲纹路和飘动的布料在桌游尺寸下也印得很漂亮，这个小场景里有很多细节可以看！"]]]],
["maker-thorns-quote", "TTRPG 冒险小队", "Party miniatures", "Thorns Tavern", 1, 640, 428, null],
["m686", "巨魔一家", "Troll family series – No.1", "chainsawsql", 1, 600, 800, [34, 3, 1, "troll-family-series-number-1-01a1cba0-9cf7-75f3-bef3-4957cc5c7daa", []]],
["maker-yuchen", "奇幻棋组", "Fantasy chess set", "Meshy 社区创作者", 1, 640, 480, null],
["m534", "尖叫者", "Screamers", "chainsawsql", 1, 600, 800, [7, 0, 1, "screamers-01a1f4cf-a1b9-7000-a58c-68633e354b9c", [["srbncristian", "very beautiful", "非常漂亮"]]]],
["maker-harlequinn", "手绘面具", "Hand-painted mask", "Meshy 社区创作者", 1, 640, 669, null],
["m1", "埃舍尔楼梯半身像", "Inside Her Mind – Escher Stairs Bust", "molder3k", 2, 600, 800, [176, 56, 7, "inside-her-mind-impossible-stairs-escher-inspired-01a106aa-8e25-709b-a1b9-e5e941a26dcb", [["MrNobody", "welldone. this is an amazing art.", "做得好，这真是件很棒的艺术品。"], ["ghilegabor", "very good idea  & artwork, :salute", "很棒的创意和作品，致敬。"], ["j.e.irizarry", "Very impressive art piece, beautifully brought together beauty and introspectiveness", "非常惊艳的作品，把美感和内省感结合得很好。"]]]],
["m740", "堕落天使", "Fallen Angel", "jonathan.sirard21", 2, 600, 800, [10, 5, 1, "fallen-angel-from-failed-print-to-finished-piece-01a0b5ab-b889-74bc-99f9-8bc3f8716bfb", []]],
["m423", "午夜绽放", "Midnight Bloom", "ONLYPOP", 2, 600, 800, [12, 4, 1, "midnight-bloom-she-smiles-anyway-midnightmischief-01a17c4d-a6bd-73fc-b8ee-7286dfef0095", []]],
["blog-voxel-bust", "体素半身像", "Voxel bust", "Meshy 博客案例", 2, 640, 427, null],
["m685", "内在小孩", "Inner Child Woman Bust", "molder3k", 2, 600, 800, [35, 16, 0, "the-weight-within-the-inner-child-01a1e525-5770-72ed-b8e2-1f63e7b7501c", []]],
["m776", "摩尔人头像花盆", "Moor's Head Planter", "siino.marco", 2, 600, 800, [7, 8, 1, "sicilian-traditional-female-moor-s-head-planter-01a153f9-6f3b-7468-956c-3619c3a3f442", [["jinzi_", "She turned out beautiful. The fruit and flower details in the crown are stunning!", "打出来很漂亮，头冠上水果和花的细节太惊艳了！"]]]],
["086-photos-of-meshy-generated-busts1", "课堂里的半身像", "Student busts", "Meshy 博客案例", 2, 534, 800, null],
["maker-lifelongeng", "黑猫摆件", "Black cat", "Meshy 社区创作者", 3, 640, 672, null],
["m711", "枫叶镂空心", "Maple Leaf Heart Decoration", "Duo3DPrint", 3, 600, 800, [25, 9, 1, "autumn-heart-tree-maple-leaf-heart-decoration-01a174c0-0d04-7438-be35-c4e1b53db8e1", [["estudiolaser43", "se ve genial", "看起来很棒"]]]],
["m712", "融化的向日葵", "Melting Sunflower Sculpture", "Lynj", 3, 600, 800, [18, 10, 0, "melting-sunflower-decorative-sculpture-01a12a62-9c6a-75e2-9f8c-d07581c26bfc", []]],
["m271", "小矮人烛台", "Christmas Gnome Candle Holder", "Duo3DPrint", 3, 600, 800, [5, 1, 0, "christmas-gnome-led-candle-holder-glowing-decor-01a1e0e5-72fa-74eb-a66a-cb5430fff61a", []]],
["m168", "圣诞树糖果碗", "Christmas Tree Candy Bowl", "Duo3DPrint", 3, 600, 800, [4, 2, 0, "christmas-tree-candy-bowl-christmas-treat-dish-01a1c1c3-22a4-7677-b25f-277a87e132ac", []]],
["m797", "低多边形嚎月狼", "Low-Poly Howling Wolf", "3DMartos", 3, 600, 800, [6, 4, 0, "my-3d-printed-low-poly-wolf-is-howling-at-a-baby-chick-01a14b34-77b0-7662-9a8b-efccc2fe035a", []]],
["maker-tony-liu", "动物戒指", "Animal rings", "Meshy 社区创作者", 3, 540, 720, null],
["111-smiling-child-patient-holding-3d-pri", "孩子的超级英雄", "Superhero toy", "Meshy 博客案例", 3, 450, 800, null],
["m7", "小木乃伊", "Little Mummy", "Zonique2k", 0, 600, 800, [324, 37, 12, "straight-out-of-the-digital-sands-of-meshy-into-the-real-01a0d4c0-3c2f-7563-b951-e84d18d99625", [["cleach", "that looks cool", "看起来很酷"], ["Meshy 官方", "That dark strip behind the eyes makes the face stand out nicely against all the bandages. Does this little desk guardian have a name?", "眼睛后面那道深色让脸在绷带里特别突出。这个桌面小守卫有名字吗？"]]]],
["m31", "跳舞骷髅", "Dabbing Skeleton", "Zonique2k", 0, 600, 800, [266, 24, 8, "the-spookiest-little-dabber-hanging-out-in-the-graveyard-01a0d4b8-6ec6-7133-98b9-e24f2f4e6bad", [["Meshy 官方", "The dab may be old, but this little guy has all eternity to keep it going 😂 Those tiny finger bones are a fun detail.", "dab 动作也许过时了，但这个小家伙可以永远摆下去 😂 小小的指骨是很有趣的细节。"]]]],
["m43", "女巫", "Wicked Witch Figurine", "heikedavies", 0, 600, 800, [217, 11, 49, "wicked-witch-of-black-hollow-01a0d849-11b9-762c-8541-1dc935471d2c", []]],
["m56", "镂空幽灵", "Voronoi Ghost", "molder3k", 0, 600, 800, [173, 13, 6, "cute-voronoi-ghost-halloween-lattice-figurine-01a0e8d9-d1b5-76d9-9acd-59e42b55761b", [["shana", "Cute! how do you clean up all the stringing?", "好可爱！拉丝是怎么清理的？"], ["Meshy 官方", "The solid black eyes stand out so nicely against the open lattice. Such a fun take on a Halloween ghost!", "实心黑眼睛在镂空网格上特别显眼，很有趣的万圣节幽灵！"]]]],
["m5", "万圣节小挂件", "Spooky Teddy Bear Keychain", "Grace", 0, 600, 800, [152, 14, 6, "my-keys-got-haunted-01a09fcc-8897-76e2-88d2-8963f1731bb7", [["cyber_fox", "That's absolutely lovely! 😍", "太可爱了！😍"], ["importacionesdemonterrey", "Estan geniales, son AMS?", "太棒了，是用 AMS 多色打的吗？"], ["og.popopo", "Wow that's awesome!", "哇，太棒了！"]]]],
["m2", "火龙", "Dragon Fire Figure", "pengtaohuang", 1, 600, 800, [151, 10, 1, "dragon-fire-01a0c388-0543-7140-b694-3ebef7dce59d", []]],
["m4", "圣瓦西里大教堂模型", "Saint Basil's Cathedral Model", "SF-DesignWorks", 1, 600, 800, [150, 9, 11, "memories-of-moscow-01a0c5a9-32a0-76c5-a100-de166b91838f", [["gianpj77", "fantastico", "太棒了"], ["Meshy 官方", "The photo in your hand really shows how small those towers are! Which part was trickiest to get printing well?", "拿在手里的照片能看出这些塔有多小！哪部分最难打好？"]]]],
["m12", "坩埚小猫", "Kitten Cauldron", "heikedavies", 0, 600, 800, [145, 50, 6, "kitten-cauldron-stylized-halloween-collectible-01a0ddee-92cf-75a5-936b-48d4963b0064", [["scarygami", "Such a cute model, here's my print in fully painted. I did some minor adjustments to the eyes in Blender before printing, to make the cat look less grumpy :)", "很可爱的模型，这是我打印并完整上色的版本。打印前在 Blender 里微调了眼睛，让猫看起来没那么凶 :)"], ["grant", "Oh, very nice", "哦，很不错"]]]],
["m61", "南瓜幽灵叠叠乐", "Pumpkin & Ghost Decor Stack", "Lynj", 0, 600, 800, [104, 9, 2, "pumpkin-ghost-decor-stack-haloween-decorations-01a09a55-6b21-72cd-9b36-a4c311165f0a", [["jacksilvaortiz82", "esta hermoso", "很漂亮"], ["Meshy 官方", "Such a cute model!! Halloween isn't far away!", "好可爱的模型！万圣节快到了！"]]]],
["m8", "破壳小龙", "Hatching Pocket Dragon", "heikedavies", 1, 600, 800, [103, 36, 2, "you-hatched-a-pocket-dragon-01a0e2d1-f7c6-72d9-b6a3-967d0884b514", [["Paris", "Brutal!!", "太猛了！！"], ["kastaldi", "very very cute", "非常非常可爱"]]]],
["m15", "鲨鱼小羊", "Shark Sheep Figurine", "yecats", 3, 601, 800, [99, 4, 3, "baby-shark-loved-past-the-point-of-repair-01a0bf4b-da59-72be-987c-a12d5fd2a23a", [["hannah", "So cute! Thanks for sharing!", "好可爱！谢谢分享！"]]]],
["m530", "小奶猫", "Detailed Tiny Kitten", "MAXSIMO", 3, 600, 800, [88, 42, 1, "tiny-cat-incredible-details-01a11d7c-fdf8-7620-9b5f-aeebd22dff2e", []]],
["m69", "快乐小幽灵", "Happy Little Ghost", "heikedavies", 0, 600, 800, [81, 24, 4, "bloom-boo-the-happiest-little-ghost-01a0e8a4-8926-7625-9a93-c0930dba51a4", [["ogogoshech", "милое приведенье", "可爱的小幽灵"], ["Meshy 官方", "Pink suits this little ghost so well! Are you thinking of making other seasonal versions with different hat decorations?", "粉色很适合这个小幽灵！有考虑换帽子做其他季节的版本吗？"]]]],
["m65", "融化骷髅药水瓶", "Melting Skull Potion Bottle", "jonathan.sirard21", 0, 600, 800, [81, 36, 3, "i-bottled-something-that-definitely-should-have-stayed-01a124ad-bec5-70d6-b0d9-ad2b2b176aab", [["hingis8es", "Is cool", "很酷"], ["ogogoshech", "классная склянка", "很酷的瓶子"]]]],
["m73", "摇滚哥布林", "Cool Goblin Figurine", "mrwillis", 1, 600, 800, [80, 7, 8, "hallowwen-2026-goblin-01a0bff6-69a8-7425-a356-87fda8618e9c", [["639396", "this is absolutley amazing haha rock on!!", "太厉害了哈哈，摇滚起来！！"], ["mrcheezle.martin", "This is amazing lol nice!", "太棒了哈哈！"], ["Grace", "This goblin has serious rockstar energy, and I can’t wait to see more of your Halloween creations this year! 🤘🎃", "这个哥布林满满摇滚明星气场，期待你今年更多的万圣节作品！🤘🎃"]]]],
["m533", "优雅猫雕塑", "Elegant Modern Cat Sculpture", "Duo3DPrint", 2, 591, 788, [76, 24, 2, "elegant-black-cat-modern-cat-sculpture-01a12c7c-0207-726a-967d-0a5789c23dff", []]],
["m537", "低多边形狮子", "Low Poly Lion Statue", "Duo3DPrint", 2, 600, 800, [71, 36, 2, "polygon-lion-majestic-low-poly-lion-statue-01a174ca-1934-71e7-bcaf-79f9d44e1b18", []]],
["m541", "蘑菇上的小龙", "Baby Dragon on a Mushroom", "Duo3DPrint", 1, 600, 800, [69, 22, 1, "cute-baby-dragon-on-mushroom-home-decor-01a0e978-c641-714f-8d6f-7beaceb80ebf", [["tmstum", "Adorable", "太可爱了"]]]],
["m544", "体素兔子", "Voxel Rabbit Figurine", "sn0wberg", 3, 600, 800, [65, 1, 3, "bro-got-voxelized-01a0af02-d0a6-733e-9f1e-5e0d9987e4bd", [["Meshy 官方", "This is too cute! Even in voxelized form, you can still see just how cute the bunny is.", "太可爱了！就算是体素化的样子，也能看出这只兔子有多可爱。"]]]],
["m547", "睡觉的狗", "Sleeping Dog Figurine", "Grace", 3, 600, 800, [63, 1, 4, "printed-my-dog-love-it-but-the-ears-came-out-rough-why-01a0aa47-7231-71d0-8a07-9b138b163774", [["ataylor7682", "this is nice.  How long did it take?", "很好看，花了多长时间？"]]]],
["m548", "黑猫 Xanadu", "Black Cat Figurine Xanadu", "Talli", 3, 600, 800, [58, 4, 4, "xanadu-from-memory-to-physical-print-01a0ac59-b766-73ff-8866-e43fd56fdb76", [["theanh75", "Wow! it so nice", "哇！太好看了"], ["Meshy 官方", "She looks beautiful, and she can forever live by your side. That is awesome. <3", "她看起来很美，可以永远陪在你身边，太好了 <3"]]]],
["m552", "镂空章鱼", "Lattice / Voronoi Octopus Sculpture", "Lynj", 2, 600, 800, [55, 3, 5, "lattice-voronoi-octopus-sculpture-01a09a59-3e4e-7646-91a0-0f78d4f77ddf", [["reiseddy", "This is amazing!!!", "太厉害了！！！"], ["Meshy 官方", "The fish have a very fancy security guard now 😂 Getting those little lattice openings that clean at 75 mm is impressive. What support settings worked for you?", "鱼缸现在有一位很讲究的保安了 😂 75 毫米的尺寸还能把镂空打得这么干净，很厉害。用了什么支撑设置？"], ["hgao5058", "This octopus is so cool!", "这只章鱼太酷了！"]]]],
["m95", "上厕所的幽灵", "Ghost on a Bathroom Break", "MiniFlow", 0, 600, 800, [53, 21, 5, "the-ghost-who-needed-a-bathroom-break-01a0f370-b49c-7278-819d-2410b6fdca7c", [["chelsea_terry1", "oh my goodness that looks so good", "天哪，看起来太好了"], ["kostkarubika005", "So cool and funny 😂", "又酷又好笑 😂"], ["Meshy 官方", "Front-page headline: “Local Haunted House Finally Gets Some Privacy.” The little newspaper makes this 😂", "头版头条：“本地鬼屋终于有了点隐私。”小报纸是点睛之笔 😂"]]]],
["m555", "机械信使马", "Mechanical Horse Courier", "SF-DesignWorks", 1, 600, 800, [52, 17, 0, "the-crown-courier-discord-daily-challenge-01a0b716-f3d1-7217-a54d-5088fcd398e2", []]],
["m560", "戴墨镜的小鸭", "Cool Duck with Sunglasses & Cap", "Duo3DPrint", 3, 600, 800, [51, 28, 0, "cool-duck-duck-with-sunglasses-cap-01a0dd78-c637-77ce-bb33-64e7e796a294", []]],
["m564", "雄鹿雕塑", "Majestic Stag Sculpture", "Duo3DPrint", 2, 600, 800, [46, 25, 0, "majestic-deer-sculpture-elegant-stag-home-decor-01a1033d-c7a7-7564-aa06-dd58c140083a", []]],
["m110", "三个南瓜伙伴", "Three Playful Pumpkin Characters", "molder3k", 0, 600, 800, [46, 10, 1, "three-playful-pumpkin-characters-a-halloween-3d-print-01a0fd38-b7c1-75b1-83b1-71d137275786", [["Meshy 官方", "The twisted shape of the tall pumpkin makes its surprised face even better. Such a fun trio!", "高个南瓜扭转的造型让它惊讶的表情更好笑了。很有趣的三人组！"]]]],
["m105", "兜帽骷髅守护者", "The Hooded Skullkeeper", "jonathan.sirard21", 0, 600, 800, [46, 11, 1, "the-hooded-skullkeeper-has-one-job-guard-the-shelf-01a09235-f140-77f2-bf7f-d19cd70d7e3c", []]],
["m6", "小圣诞树", "I’m obsessed with my little tree 🌲💚", "jinzi_", 3, 600, 800, [46, 11, 0, "i-m-obsessed-with-my-little-tree-01a1bfc8-b592-7620-ba11-30e172cfb69b", []]],
["m18", "药剂师游侠", "Rogue Apothecary Shop Owner", "WWargamer", 1, 600, 800, [43, 7, 4, "rogue-apothecary-shop-owner-01a1b40d-a733-76d3-b34f-7ef8aa9c7641", [["jmckerron64", "Awesome looks great", "太棒了，看起来很好"]]]],
["m115", "镜中倒影", "My reflection.", "3DMinisByChad", 0, 600, 800, [42, 9, 2, "my-reflection-01a1927a-fe7d-7235-8e6c-3cc03cde1906", [["Meshy 官方", "Me when I look in the mirror in the morning after staying up all night vibe coding.", "熬夜 vibe coding 一整晚后，早上照镜子的我。"]]]],
["m22", "跑腿少年", "Errand Boy Miniature", "WWargamer", 1, 600, 800, [42, 15, 1, "errand-boy-01a1c6b9-d999-73c9-9032-f5f41a3b4b75", [["surfmathieu", "Nice Painting !!!", "上色很棒！！！"]]]],
["m124", "破墙骷髅挂饰", "Emerging Skeleton Wall Decor", "MAXSIMO", 0, 599, 800, [40, 10, 6, "the-skeleton-is-coming-for-you-01a163ea-b81b-76e8-b1ce-781461ed416b", [["Destroyer-X", "this is so awesome definitely making this.", "太棒了，我一定要做一个。"], ["mightymike", "this is so cool", "太酷了"], ["Kali-BlackHouse", "this is sick!", "太炸了！"]]]],
["m11", "东京塔圣诞挂饰", "Tokyo Tower Christmas Ornament", "sn0wberg", 3, 600, 800, [40, 1, 2, "this-had-no-business-printing-this-well-01a0ccf6-52ed-73aa-81b1-55accf19916b", [["Meshy 官方", "A souvenir made from your own trip photo feels extra personal. How big is the finished piece?", "用自己旅行照片做的纪念品格外有意义。成品有多大？"]]]],
["m54", "滕王阁", "Tengwang Pavilion", "jinkunsun---", 1, 600, 800, [19, 9, 0, "%E6%BB%95%E7%8E%8B%E9%98%81-01a134b5-312d-738a-838a-bd1dba027486", []]],
["m0", "糖果屋", "The Candy House", "dmitryrotar", 0, 600, 800, [58, 16, 1, "the-candy-house-01a1887e-8699-703c-b95f-bce89e06cd45", [["sonyawinskistruga", "șo cool! the new vision of candy house fairy tale", "太酷了！糖果屋童话的新演绎"]]]],
["m610", "橘猫摆件", "Orange Cat Figurine", "wither_fruit3d", 3, 601, 800, [21, 5, 3, "my-orange-cat-01a0ffe6-9baa-779a-818e-cb80eda6a557", [["ysproottell", "So cute! ❤️", "好可爱！❤️"], ["brendaacucinamelendez", "cute", "可爱"]]]]
];

/* Makers wall: an endless masonry of real prints that keeps drifting upward,
   can be dragged / flicked in any direction, and opens one print as a small card
   (photo + maker + community stats + real comments) over a blurred wall.
   Each column loops on its own height, so no work is ever shown twice. */
(() => {
  const root = document.getElementById('mkWall');
  if (!root) return;
  const layer = root.querySelector('.mkw__layer'), card = root.querySelector('.mkw__card');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mod = (a, n) => ((a % n) + n) % n;
  const DIR = 'assets/makers/', V = '?v=1';
  const T = {
    zh: { ch: ['暗面与万圣', '桌游与收藏', '人像与雕塑', '生活与节日'], maker: '创作者', likes: '点赞', saves: '收藏', cmts: '评论', said: '社区评论',
      none: '这件作品还没有评论。', blog: '来自 Meshy 博客与社区的实物照片。', post: '查看原帖', close: '关闭',
      who: { 'Meshy 官方': 'Meshy 官方', 'Meshy 社区创作者': 'Meshy 社区创作者', 'Meshy 博客案例': 'Meshy 博客案例' } },
    en: { ch: ['Dark & Halloween', 'Tabletop & collectibles', 'Portraits & sculpture', 'Home & holidays'], maker: 'Maker', likes: 'likes', saves: 'saves', cmts: 'comments', said: 'From the community',
      none: 'No comments yet.', blog: 'Real print photo from the Meshy blog and community.', post: 'View post', close: 'Close',
      who: { 'Meshy 官方': 'Meshy', 'Meshy 社区创作者': 'Meshy community maker', 'Meshy 博客案例': 'Meshy blog' } },
  };
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'zh');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let cols = [], its = [], STEP = 230, TW = 0, G = 14;
  function build() {
    const narrow = root.clientWidth < 640, CW = narrow ? 150 : 216;
    G = narrow ? 10 : 14; STEP = CW + G;
    const COLS = Math.max(8, Math.ceil(root.clientWidth / STEP) + 2); TW = COLS * STEP;
    layer.textContent = ''; cols = Array.from({ length: COLS }, () => ({ h: 0 })); its = [];
    const n = MK_WORKS.length;
    for (let k = 0; k < n; k++) {
      const i = (k * 13) % n, w = MK_WORKS[i];                 // spread the chapters around the wall
      const h = Math.round(Math.min(Math.max(CW * w[6] / w[5], CW * .86), CW * 1.48));
      const c = cols.reduce((a, b) => (b.h < a.h ? b : a));
      const el = document.createElement('button'); el.type = 'button'; el.className = 'mkw__it'; el.dataset.i = i;
      el.style.width = CW + 'px'; el.style.height = h + 'px';
      el.innerHTML = `<img src="${DIR + w[0]}.webp${V}" alt="" loading="lazy" decoding="async" draggable="false"><span class="mkw__cap"></span>`;
      layer.appendChild(el);
      its.push({ el, img: el.querySelector('img'), i, h, col: cols.indexOf(c), y: c.h, l: 0, d: 0 }); c.h += h + G;
    }
    label();
  }
  function label() {
    const L = lang();
    its.forEach(t => { const w = MK_WORKS[t.i], name = L === 'en' ? w[2] : w[1]; t.el.querySelector('.mkw__cap').textContent = name; t.el.setAttribute('aria-label', name); t.el.querySelector('img').alt = name; });
  }

  let sq = 0, lastSY = scrollY;
  addEventListener('scroll', () => { sq -= (scrollY - lastSY) * .55; lastSY = scrollY; }, { passive: true });
  let closedAt = 0;
  let ox = 0, oy = 0, vx = 0, vy = 0, drag = false, lx = 0, ly = 0, moved = 0, downEl = null, hover = false, open = -1, seen = false, speed = 0;
  const AUTO = reduce ? 0 : -0.15;   // slow and straight (a sideways drift felt dizzy)
  // idle drift: columns take turns — one moves up, the next moves down
  let dr = 0; const cdir = c => (c % 2 ? -1 : 1), cy = t => t.y + oy + dr * cdir(t.col);
  const pos = t => { const c = cols[t.col]; return [mod(t.col * STEP + ox + STEP, TW) - STEP + (root.clientWidth - TW) / 2 + STEP / 2, mod(cy(t) + 360, c.h) - 360]; };
  let looping = false, lastF = 0;
  function frame() {
    if (!seen) { looping = false; lastF = 0; return; }
    const nf = performance.now(), fk = lastF ? Math.min(3, (nf - lastF) / 16.7) : 1; lastF = nf;   // same speed on 60 and 120 Hz screens
    if (!drag && open < 0) {
      ox += vx; oy += vy; vx *= .94; vy *= .94;
      speed += ((hover ? AUTO * .35 : AUTO) - speed) * .05; dr += speed * fk;   // slow drift, up in one column, down in the next
    }
    // page scroll also carries the wall: down the page → it slides up a little (eased)
    if (open < 0) { const k = sq * .18; oy += k; sq -= k; }   // up/down only
    const now = performance.now();
    if (ent === 'go' && now - t0 > endAt) { ent = 'done'; its.forEach(clearEnt); layer.style.transform = layer.style.transformOrigin = layer.style.transition = layer.style.opacity = ''; veil.style.opacity = '0'; }
    const entering = ent !== 'done';
    if (entering) enterLayer(ent === 'go' ? now - t0 : 0);
    // nothing of the wall shows until it has properly scrolled in and the entrance starts
    const hide = ent === 'wait' ? 'hidden' : ''; if (layer.style.visibility !== hide) layer.style.visibility = hide;
    if (FX === 'slot' && entering) {
      // the reels fade up out of the panel while they get going, and a soft veil over the top and bottom
      // edges (like a slot window) melts away as the last reel settles
      const g = ent === 'go' ? now - t0 : 0, sm = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
      layer.style.opacity = sm(g / 750).toFixed(3);
      veil.style.opacity = (1 - sm((g - (endAt - 700)) / 650)).toFixed(3);
    }
    for (const t of its) {
      const [x, y] = pos(t);
      // hover: cards near the pointer lift a little, falling off with distance, and settle back softly
      let lt = 0;
      if (px > -1e4 && !drag && open < 0 && !entering) { const d = Math.hypot(x + STEP / 2 - px, y + t.h / 2 - py); lt = Math.max(0, 1 - d / 300); lt *= lt; }
      t.l += (lt - t.l) * .14; if (t.l < .002) t.l = 0;
      let tf = `translate3d(${x}px,${(y - t.l * 8).toFixed(2)}px,0)` + (t.l ? ` scale(${(1 + t.l * .035).toFixed(4)})` : '');
      // slot: every reel starts spinning at once and they stop one after another (d stretches the spin)
      const kk = FX === 'slot' ? (now - t0) / (DUR + t.d) : (now - t0 - t.d) / DUR;
      if (entering) tf = enter(t, x, y, ent === 'go' ? Math.min(1, Math.max(0, kk)) : 0, tf);
      t.el.style.transform = tf;
    }
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(es => {
    const was = seen; seen = es[0].isIntersecting;
    if (seen && !was && !looping) { looping = true; requestAnimationFrame(frame); }
    if (!seen && open < 0 && !reduce) { ent = 'wait'; its.forEach(clearEnt); layer.style.visibility = 'hidden'; }   // fully gone: ready to play again next time
  }).observe(root);

  /* ---- entrance: plays every time the wall scrolls into view (collected from transitions.dev patterns) ----
     rise  masked rise: each card climbs out of its own mask while the photo inside zooms back
           to size, columns rolling out from the centre
     wave  cards pop up from small, in a diagonal wave from the top-left
     flip  cards fold up from their bottom edge in 3D, from the centre outward
     deal  all the prints wait in one messy pile in the middle, then get dealt out to their places (spring)
     scatter  the prints are thrown in from all over, spinning, and land in the wall
     tilt  the wall lies back in 3D like a table seen from the side, then swings up to face you while
           the prints drop onto it row by row
     zoom  starts deep inside one print in the middle and pulls back to reveal the whole wall
     tunnel  (motionsites · card-tunnel portfolio) the prints line the inside of a tunnel that runs away
             from you; the camera backs out and the tunnel unrolls flat into the wall
     slot    (default) (transitions.dev · number drum) every column spins like a slot-machine reel and lands one
             after another, left to right, with a little bounce
     print   every card prints itself: a lime layer line climbs from the bed and the photo builds up
             behind it, all the printers running at once
     ?mkfx=… picks one (for the comparison board). */
  const FX = (new URLSearchParams(location.search).get('mkfx') || 'slot');
  const DUR = { wave: 900, deal: 950, scatter: 1400, tilt: 900, zoom: 1, tunnel: 2200, slot: 2000, print: 1500 }[FX] || 1150;
  const LDUR = { tilt: 1900, zoom: 2300 }[FX] || 0;   // whole-wall camera move
  let focus = null;
  let ent = reduce ? 'done' : 'wait', t0 = 0, endAt = 0, px = -1e5, py = 0;
  if (!reduce) layer.style.visibility = 'hidden';
  const veil = document.createElement('div'); veil.className = 'mkw__veil'; veil.setAttribute('aria-hidden', 'true'); layer.after(veil);
  const eo = k => 1 - Math.pow(1 - k, 4), eback = k => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
  function clearEnt(t) { t.el.style.clipPath = t.el.style.opacity = t.el.style.transformOrigin = t.el.style.zIndex = ''; t.img.style.transform = t.img.style.transition = t.img.style.clipPath = ''; if (t.pl) t.pl.style.opacity = '0'; layer.style.perspective = ''; }
  function enterLayer(ms) {
    if (!LDUR) return;
    const k = Math.min(1, ms / LDUR), E = FX === 'zoom' ? (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2) : eo(k);   // zoom: slow in, slow out, so the pull-back reads
    layer.style.transition = 'none';
    if (FX === 'tilt') {
      layer.style.transformOrigin = '50% 70%';
      layer.style.transform = `perspective(1500px) translate3d(0,${((1 - E) * 140).toFixed(1)}px,0) rotateX(${((1 - E) * 62).toFixed(2)}deg) rotateZ(${(-(1 - E) * 12).toFixed(2)}deg) scale(${(.72 + .28 * E).toFixed(4)})`;
    } else if (FX === 'zoom' && focus) {
      layer.style.transformOrigin = `${focus[0]}px ${focus[1]}px`;
      layer.style.transform = `rotate(${(-(1 - E) * 8).toFixed(2)}deg) scale(${(1 + (1 - E) * 3.2).toFixed(4)})`;
    }
  }
  function start() {
    if (ent !== 'wait') return;
    const W = root.clientWidth, H = root.clientHeight, cc = W / 2;
    let max = 0;
    for (const t of its) {
      const [x, y] = pos(t), cx = x + STEP / 2, cy = Math.max(0, Math.min(H, y));
      const col = Math.abs(cx - cc) / STEP;
      t.d = FX === 'wave' ? (Math.max(0, cx) + cy) / (W + H) * 750
        : FX === 'scatter' ? Math.random() * 500
        : FX === 'tilt' ? 250 + cy / H * 650 + Math.random() * 160
        : FX === 'zoom' || FX === 'deal' || FX === 'tunnel' ? 0
        : FX === 'slot' ? Math.max(0, Math.round((cx - STEP / 2) / STEP)) * 120
        : FX === 'print' ? Math.random() * 650
        : col * 55 + cy / H * 130 + Math.random() * 170;   // rise: centre-out and top-down, plus a small per-card jitter so no two land together
      t.dist = Math.hypot(cx - cc, y + t.h / 2 - H / 2);
    }
    if (FX === 'deal') {   // nearest the middle goes first; the pile's top card is always the next one out
      [...its].sort((a, b) => a.dist - b.dist).forEach((t, n) => { t.d = n * 16; t.el.style.zIndex = 200 - n; });
    }
    if (FX === 'zoom') {
      const f = its.reduce((a, b) => (b.dist < a.dist ? b : a)), [fx, fy] = pos(f);
      focus = [fx + STEP / 2, fy + f.h / 2];
    }
    its.forEach(t => { max = Math.max(max, t.d); });
    t0 = performance.now(); endAt = Math.max(max + DUR, LDUR) + 50; ent = 'go';
    if (FX === 'scatter') its.forEach(t => { t.rs = null; });   // a new throw every time
  }
  function enter(t, x, y, k, tf) {
    const e = eo(k), base = `translate3d(${x}px,${y}px,0)`;
    if (!t.rs) t.rs = [Math.random() - .5, Math.random() - .5, Math.random() - .5, Math.random()];   // per-card random throw
    if (FX === 'zoom') return tf;
    if (FX === 'slot') {   // the column's reel runs ahead and settles onto its spot
      // ~2.3 wall-heights of travel, so it clearly reads as a reel; the reel winds up gently (smoothstep on time, so no sudden
      // jump), runs, then eases onto its spot (quartic tail, so the landing is soft)
      const c = cols[t.col], H = root.clientHeight, sk = k * k * (3 - 2 * k), b = 1 - Math.pow(1 - sk, 4);
      const ry = mod(cy(t) - (1 - b) * H * 2.3 + 360, c.h) - 360;
      return `translate3d(${x}px,${ry.toFixed(1)}px,0)`;
    }
    if (FX === 'print') {   // the photo builds up from the bed behind a glowing layer line
      const p = k * k * (3 - 2 * k);
      if (!t.pl) { t.pl = document.createElement('i'); t.pl.className = 'mkw__pl'; t.el.appendChild(t.pl); }
      t.img.style.clipPath = `inset(${((1 - p) * 100).toFixed(2)}% 0 0 0)`;
      t.pl.style.opacity = k > 0 && k < 1 ? '1' : '0';
      t.pl.style.transform = `translate3d(0,${((1 - p) * t.h - 1).toFixed(1)}px,0)`;
      return tf;
    }
    if (FX === 'tunnel') {
      const W = root.clientWidth, H = root.clientHeight, CW = STEP - G;
      const q = 1 - (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);   // slow in, slow out
      layer.style.perspective = '700px';
      const dx = x + CW / 2 - W / 2, dy = y + t.h / 2 - H / 2, r = Math.hypot(dx, dy), rmax = Math.hypot(W, H) / 2;
      const th = Math.atan2(dy, dx) + q * .9, R = Math.min(W, H) * .5;   // the tunnel also twists as it unrolls
      const tx = W / 2 + Math.cos(th) * R - CW / 2, ty = H / 2 + Math.sin(th) * R - t.h / 2, tz = -(1 - Math.min(1, r / rmax)) * 2600 + 120;
      const nx = x + (tx - x) * q, ny = y + (ty - y) * q, a = Math.atan2(dy, dx);
      return `translate3d(${nx.toFixed(1)}px,${ny.toFixed(1)}px,${(tz * q).toFixed(1)}px) rotateZ(${a.toFixed(4)}rad) rotateY(${(q * 88).toFixed(2)}deg) rotateZ(${(-a).toFixed(4)}rad)`;
    }
    if (FX === 'deal') {
      const W = root.clientWidth, H = root.clientHeight, sx = W / 2 - (STEP - G) / 2, sy = H / 2 - t.h / 2, b = eback(k);
      const nx = sx + (x - sx) * b, ny = sy + (y - sy) * b, r = t.rs[0] * 26 * (1 - e);
      return `translate3d(${nx.toFixed(1)}px,${ny.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) scale(${(.86 + .14 * e).toFixed(4)})`;
    }
    if (FX === 'scatter') {
      const W = root.clientWidth, H = root.clientHeight, q = 1 - e;
      t.el.style.opacity = Math.min(1, k * 3).toFixed(3);
      return `${base} translate3d(${(t.rs[0] * W * 1.5 * q).toFixed(1)}px,${((t.rs[1] * 1.6 + .35) * H * q).toFixed(1)}px,0) rotate(${(t.rs[2] * 140 * q).toFixed(2)}deg) scale(${(1 - (.55 - t.rs[3] * .3) * q).toFixed(4)})`;
    }
    if (FX === 'tilt') {
      t.el.style.opacity = Math.min(1, k * 2.5).toFixed(3);
      return `${base} translate3d(0,${(-(1 - e) * 90).toFixed(1)}px,0) scale(${(1 + (1 - e) * .7).toFixed(4)})`;
    }
    if (FX === 'wave') {
      t.el.style.opacity = Math.min(1, k * 2.2).toFixed(3);
      return `${base} translate3d(0,${((1 - e) * 46).toFixed(1)}px,0) scale(${(.55 + .45 * eback(k)).toFixed(4)})`;
    }
    if (FX === 'flip') {
      t.el.style.transformOrigin = '50% 100%'; t.el.style.opacity = Math.min(1, k * 2.5).toFixed(3);
      return `${base} perspective(900px) translate3d(0,${((1 - e) * 70).toFixed(1)}px,0) rotateX(${(-(1 - e) * 78).toFixed(2)}deg)`;
    }
    // rise: the card's own mask opens from the bottom while it climbs; the photo inside settles from 1.35×
    t.el.style.clipPath = `inset(${((1 - e) * 100).toFixed(2)}% 0 0 0 round 14px)`;
    t.img.style.transition = 'none'; t.img.style.transform = `scale(${(1.35 - .35 * e).toFixed(4)})`;
    return `${base} translate3d(0,${((1 - e) * 150).toFixed(1)}px,0)`;
  }
  // most of the wall on screen — or, on screens shorter than the wall, most of the screen filled by it
  new IntersectionObserver(es => { const e = es[0]; if (e.intersectionRatio >= .7 || e.intersectionRect.height >= innerHeight * .7) start(); }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(root);
  // the entrances move every card through the visible area, so fetch all the photos a little before the wall arrives
  const pre = new IntersectionObserver(es => { if (es[0].isIntersecting) { its.forEach(t => { t.img.loading = 'eager'; }); pre.disconnect(); } }, { rootMargin: '900px 0px' });
  pre.observe(root);
  root.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = root.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
  root.addEventListener('pointerleave', () => { px = -1e5; });

  root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
  root.addEventListener('pointerleave', () => hover = false);
  root.addEventListener('pointerdown', e => {
    if (open >= 0 || e.button > 0 || performance.now() - closedAt < 600) return;   // just closed: don't open what's behind
    drag = true; moved = 0; lx = e.clientX; ly = e.clientY; vx = vy = 0; downEl = e.target.closest('.mkw__it');
    root.setPointerCapture(e.pointerId); root.classList.add('is-grab');
  });
  root.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
    ox += dx; oy += dy; vx = dx; vy = dy; moved += Math.abs(dx) + Math.abs(dy);
  });
  const up = e => {
    if (!drag) return; drag = false; root.classList.remove('is-grab');
    if (e.type === 'pointerup' && moved < 6 && downEl && open < 0) show(+downEl.dataset.i, downEl);
  };
  root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
  root.addEventListener('keydown', e => { const b = e.target.closest('.mkw__it'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(+b.dataset.i, b); } });

  /* ---- the card ---- */
  function fill(i) {
    const L = lang(), t = T[L], w = MK_WORKS[i], m = w[7];
    const name = L === 'en' ? w[2] : w[1], sub = L === 'en' ? '' : w[2];
    const who = s => esc(t.who[s] || s);
    card.querySelector('.mkw__ph').innerHTML = `<img src="${DIR + w[0]}.webp${V}" alt="${esc(name)}" width="${w[5]}" height="${w[6]}">`;
    card.querySelector('.mkw__ph').style.aspectRatio = `${w[5]} / ${w[6]}`;
    // photo first: just the name, who made it, and one line from the community
    let html = `<h3 class="mkw__t">${esc(name)}</h3><p class="mkw__by">${who(w[3])}</p>`;
    const c = m && m[4].find(c => c[0] !== 'Meshy 官方') || m && m[4][0];
    if (c) html += `<p class="mkw__say">“${esc(L === 'zh' && c[2] ? c[2] : c[1])}”</p>`;
    card.querySelector('.mkw__info').innerHTML = html;
    card.querySelector('.mkw__x').setAttribute('aria-label', t.close);
  }
  let srcEl = null;
  function flipFrom(el) {
    const a = el.getBoundingClientRect(), b = card.getBoundingClientRect();
    const s = Math.max(.15, a.width / b.width);
    card.style.transition = 'none';
    card.style.transform = `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px, ${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${s})`;
    card.style.opacity = '0';
    card.offsetWidth; card.style.transition = ''; card.style.transform = ''; card.style.opacity = '';
  }
  function show(i, el) {
    open = i; srcEl = el; vx = vy = 0; fill(i);
    card.hidden = false; card.style.pointerEvents = ''; root.classList.add('is-open'); flipFrom(el);
    card.querySelector('.mkw__x').focus({ preventScroll: true });
  }
  function close() {
    if (open < 0) return;
    const r = srcEl && srcEl.getBoundingClientRect(), b = card.getBoundingClientRect(), wr = root.getBoundingClientRect();
    const inView = r && r.bottom > wr.top && r.top < wr.bottom;
    card.style.transform = inView ? `translate(${r.left + r.width / 2 - (b.left + b.width / 2)}px, ${r.top + r.height / 2 - (b.top + b.height / 2)}px) scale(${Math.max(.15, r.width / b.width)})` : 'scale(.94)';
    card.style.opacity = '0'; card.style.pointerEvents = 'none'; root.classList.remove('is-open'); closedAt = performance.now();
    const el = srcEl; open = -1;
    setTimeout(() => { if (open < 0) { card.hidden = true; card.style.transform = ''; card.style.opacity = ''; } }, 420);
    if (el) el.focus({ preventScroll: true });
  }
  root.querySelector('.mkw__dim').addEventListener('click', close);
  // any press outside the open photo closes it (also outside the wall), and the press goes no further
  document.addEventListener('pointerdown', e => {
    if (open < 0 || card.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation(); close();
  }, true);
  // scrolling the wall away also closes it
  new IntersectionObserver(es => { if (open >= 0 && !es[0].isIntersecting) close(); }, { threshold: .25 }).observe(root);
  card.querySelector('.mkw__x').addEventListener('click', close);
  addEventListener('keydown', e => { if (open >= 0 && e.key === 'Escape') close(); });

  document.addEventListener('langchange', () => { label(); if (open >= 0) fill(open); });
  let lastW = root.clientWidth;
  addEventListener('resize', () => { const w = root.clientWidth; if ((w < 640) !== (lastW < 640) || Math.abs(w - lastW) > 200) { lastW = w; if (open >= 0) close(); build(); } });
  build();
})();
