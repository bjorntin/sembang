// Each cue and reply holds the English meaning, Singapore Malay and Indonesian.
// English can vary by track when a local detail such as currency changes.
export const course = [
  {
    id: "greet",
    title: "Say hello",
    goal: "Greet a classmate and keep the chat going",
    partner: "Classmate",
    tip: {
      ms: "Dah makan? means “Have you eaten?” It can be a friendly way to check in. A short answer is fine.",
      id: "Sudah makan? means “Have you eaten?” With a classmate you know, kamu can mean “you”."
    },
    mission: "Greet a classmate and ask if they’ve eaten before they ask you.",
    turns: [
      {
        cue: ["Good morning! How are you?", "Selamat pagi! Apa khabar?", "Selamat pagi! Apa kabar?"],
        reply: ["I’m well, thanks.", "Khabar baik, terima kasih.", "Baik, terima kasih."],
        hint: {
          ms: "Khabar baik answers apa khabar. Add terima kasih to say thanks.",
          id: "Baik means “well”. Follow it with terima kasih."
        }
      },
      {
        cue: ["Have you eaten?", "Dah makan?", "Sudah makan?"],
        reply: ["Not yet. Have you?", "Belum. Awak dah makan?", "Belum. Kamu sudah makan?"],
        hint: {
          ms: "Belum means “not yet”. Put awak before the same question to ask it back.",
          id: "Answer with belum, then put kamu before the question to ask it back."
        }
      },
      {
        cue: ["Yes. Where are you going?", "Dah. Nak pergi mana?", "Sudah. Mau ke mana?"],
        reply: ["I’m going to the canteen.", "Saya nak pergi ke kantin.", "Saya mau ke kantin."],
        hint: {
          ms: "Saya nak pergi ke means “I’m heading to”. End with a place.",
          id: "Saya mau ke plus a place tells someone where you’re headed."
        }
      },
      {
        cue: ["Let’s go together!", "Jom pergi sama-sama!", "Ayo pergi bareng!"],
        reply: ["Sure, let’s go!", "Boleh, jom!", "Boleh, ayo!"],
        hint: {
          ms: "Boleh accepts the invitation. Jom is a casual “let’s go”.",
          id: "Boleh signals agreement. Ayo adds “let’s go”."
        }
      }
    ]
  },
  {
    id: "food",
    title: "Order lunch",
    goal: "Order fried rice to go with a little chilli",
    partner: "Food stall owner",
    tip: {
      ms: "At a stall, listen for makan sini for eating here and bungkus for takeaway. Say the dish first and the quantity after it.",
      id: "A server might ask makan di sini atau dibungkus? Choose dibungkus to have the food packed to go."
    },
    mission: "Order two portions of fried rice and say you’ll eat there.",
    turns: [
      {
        cue: ["What would you like to eat?", "Nak makan apa?", "Mau makan apa?"],
        reply: ["I’d like one fried rice.", "Saya nak nasi goreng satu.", "Saya mau pesan nasi goreng satu."],
        hint: {
          ms: "Saya nak starts an order. Nasi goreng is fried rice and satu means one.",
          id: "Saya mau pesan means “I’d like to order”. End with satu for one portion."
        }
      },
      {
        cue: ["Would you like an egg?", "Nak tambah telur?", "Mau tambah telur?"],
        reply: ["Yes, one egg, please.", "Ya, tambah satu telur.", "Iya, tambah satu telur, ya."],
        hint: {
          ms: "Tambah means “add”. Use it with satu telur for one egg.",
          id: "Tambah means “add”. A gentle ya at the end softens the request."
        }
      },
      {
        cue: ["How much chilli?", "Nak berapa banyak cili?", "Cabainya seberapa banyak?"],
        reply: ["Just a little chilli.", "Cili sikit saja.", "Cabai sedikit saja."],
        hint: {
          ms: "Sikit is a spoken form of sedikit. Sikit saja means “just a little”.",
          id: "Put sedikit saja after the ingredient to ask for just a little."
        }
      },
      {
        cue: ["For here or to go?", "Makan sini atau bungkus?", "Makan di sini atau dibungkus?"],
        reply: ["To go, thanks.", "Bungkus, terima kasih.", "Dibungkus, terima kasih."],
        hint: {
          ms: "Bungkus asks for takeaway. Say makan sini if you’re staying.",
          id: "Dibungkus asks for takeaway. Say makan di sini if you’re staying."
        }
      }
    ]
  },
  {
    id: "repeat",
    title: "Ask for a repeat",
    goal: "Check a meeting time you missed",
    partner: "Colleague",
    tip: {
      ms: "Start with maaf when you need to interrupt. Boleh ulang? works whenever you miss a word or a whole sentence.",
      id: "Start with maaf to interrupt politely. Bisa diulangi? asks for a repeat without having to say who should repeat it."
    },
    mission: "Ask someone to say a time twice, then repeat the time back to them.",
    turns: [
      {
        cue: ["We’re meeting tomorrow at nine.", "Kita jumpa esok pukul sembilan.", "Kita ketemu besok jam sembilan."],
        reply: ["Sorry, could you repeat that?", "Maaf, boleh ulang?", "Maaf, bisa diulangi?"],
        hint: {
          ms: "Pair boleh with ulang to ask for a repeat.",
          id: "Bisa starts a request. Diulangi means “repeated”."
        }
      },
      {
        cue: ["Tomorrow at nine.", "Esok pukul sembilan.", "Besok jam sembilan."],
        reply: ["Could you speak more slowly?", "Boleh cakap perlahan sikit?", "Bisa bicara lebih pelan?"],
        hint: {
          ms: "Cakap means “speak”. Perlahan sikit asks for a slightly slower pace.",
          id: "Bicara means “speak”. Lebih pelan asks for a slower pace."
        }
      },
      {
        cue: ["Of course. Tomorrow. At nine.", "Boleh. Esok. Pukul sembilan.", "Bisa. Besok. Jam sembilan."],
        reply: ["Nine in the morning, right?", "Pukul sembilan pagi, kan?", "Jam sembilan pagi, kan?"],
        hint: {
          ms: "Pukul introduces a clock time. Add kan? to check what you heard.",
          id: "Jam introduces a clock time. A final kan? asks for confirmation."
        }
      },
      {
        cue: ["Yes, that’s right.", "Ya, betul.", "Iya, betul."],
        reply: ["I understand now. Thanks.", "Sekarang saya dah faham. Terima kasih.", "Sekarang saya sudah paham. Terima kasih."],
        hint: {
          ms: "Sekarang means “now”. Dah faham tells them it’s clear.",
          id: "Sekarang means “now”. Sudah paham tells them you’ve understood."
        }
      }
    ]
  },
  {
    id: "prices",
    title: "Check the price",
    goal: "Ask the price of fruit and check the total",
    partner: "Fruit seller",
    tip: {
      ms: "At this Singapore stall, prices are in dollars. Satu means one, dua means two and empat means four.",
      id: "Listen for ribu, meaning “thousand”. At this Indonesian stall, sepuluh ribu means ten thousand rupiah."
    },
    mission: "Pick another fruit at a stall and ask for the price of three.",
    turns: [
      {
        cue: ["Would you like some mangoes?", "Nak mangga?", "Mau mangga?"],
        reply: ["How much is one?", "Berapa harga sebiji?", "Satu buah berapa?"],
        hint: {
          ms: "Berapa harga asks the price. Sebiji counts one fruit here.",
          id: "Satu buah counts one piece of fruit. Berapa asks how much."
        }
      },
      {
        cue: [
          { ms: "Two dollars each.", id: "Ten thousand rupiah each." },
          "Dua dolar sebiji.",
          "Sepuluh ribu rupiah satu buah."
        ],
        reply: ["I’ll take two.", "Saya nak dua biji.", "Saya mau dua buah."],
        hint: {
          ms: "For two mangoes, change sebiji to dua biji.",
          id: "Keep buah and change the number from satu to dua."
        }
      },
      {
        cue: ["Anything else?", "Nak apa-apa lagi?", "Mau yang lain?"],
        reply: ["That’s all. How much altogether?", "Itu saja. Berapa semuanya?", "Itu saja. Totalnya berapa?"],
        hint: {
          ms: "Itu saja ends the order. Semuanya refers to everything together.",
          id: "Itu saja ends the order. Totalnya means “the total”."
        }
      },
      {
        cue: [
          { ms: "Four dollars altogether.", id: "Twenty thousand rupiah altogether." },
          "Semuanya empat dolar.",
          "Totalnya dua puluh ribu rupiah."
        ],
        reply: ["I’ll pay in cash. Thanks.", "Saya bayar tunai. Terima kasih.", "Saya bayar tunai. Terima kasih."],
        hint: {
          ms: "Bayar means “pay”. Add tunai for cash.",
          id: "Bayar tunai means “pay in cash”. You may also hear pakai uang tunai."
        }
      }
    ]
  },
  {
    id: "directions",
    title: "Find the station",
    goal: "Ask for directions and check a turn",
    partner: "Passer-by",
    tip: {
      ms: "Listen for terus to keep going straight, then belok for a turn. Kiri means left and kanan means right.",
      id: "Lurus means straight ahead. Listen for belok kiri to turn left or belok kanan to turn right."
    },
    mission: "Ask the way to a different landmark and repeat the first turn back.",
    turns: [
      {
        cue: ["Can I help?", "Boleh saya bantu?", "Ada yang bisa saya bantu?"],
        reply: ["Yes, where’s the station?", "Ya, stesen di mana?", "Iya, stasiun di mana?"],
        hint: {
          ms: "Name the place first. Add di mana? to ask where it is.",
          id: "Stasiun is the station. Di mana? asks where it is."
        }
      },
      {
        cue: ["Go straight to the bank.", "Jalan terus sampai ke bank.", "Jalan lurus sampai ke bank."],
        reply: ["Do I turn left there?", "Belok kiri di situ?", "Belok kiri di situ?"],
        hint: {
          ms: "Put kiri after belok for “turn left”. Di situ means “there”.",
          id: "Say belok kiri with a rising tone to check a left turn."
        }
      },
      {
        cue: ["Turn right at the bank.", "Belok kanan di bank.", "Belok kanan di bank."],
        reply: ["Right, got it. Is it far?", "Kanan, faham. Jauh tak?", "Kanan, paham. Jauh nggak?"],
        hint: {
          ms: "Echo kanan to confirm the correction. Jauh tak? asks about distance.",
          id: "Echo kanan for “right”. In casual speech, jauh nggak? asks if it’s far."
        }
      },
      {
        cue: ["It’s close. Just five minutes.", "Dekat. Lima minit saja.", "Dekat. Lima menit saja."],
        reply: ["Okay, thanks for your help.", "Baik, terima kasih sebab tolong saya.", "Baik, terima kasih atas bantuannya."],
        hint: {
          ms: "After terima kasih, sebab tolong saya means “for helping me”.",
          id: "Add atas bantuannya to thank someone specifically for their help."
        }
      }
    ]
  },
  {
    id: "ride",
    title: "Take a taxi",
    goal: "Tell the driver where to drop you off",
    partner: "Taxi driver",
    tip: {
      ms: "Ke introduces a destination. Di marks the spot where you want to get out. Listen for the change in ke pasar and di sini.",
      id: "Use ke for your destination and di for the drop-off spot. Turun means “get out” when you’re in a vehicle."
    },
    mission: "Choose a new destination and ask to get out near its entrance.",
    turns: [
      {
        cue: ["Where are you headed?", "Nak pergi mana?", "Mau ke mana?"],
        reply: ["I’d like to go to the market.", "Saya nak ke pasar.", "Saya mau ke pasar."],
        hint: {
          ms: "Say saya nak ke, then name the destination. Pasar means market.",
          id: "Say saya mau ke, then add pasar for the market."
        }
      },
      {
        cue: ["The one near the park?", "Yang dekat taman tu?", "Yang dekat taman itu?"],
        reply: ["Yes, that’s the one.", "Ya, yang itu.", "Iya, yang itu."],
        hint: {
          ms: "Yang itu means “that one”. You’ll also hear the shorter yang tu.",
          id: "Use yang itu to confirm a choice. Yang ini means “this one”."
        }
      },
      {
        cue: ["Where would you like to get out?", "Nak turun di mana?", "Mau turun di mana?"],
        reply: ["In front of the main entrance.", "Di depan pintu utama.", "Di depan pintu utama."],
        hint: {
          ms: "Di depan means “in front of”. Pintu utama is the main entrance.",
          id: "Start with di depan and add a landmark such as pintu utama."
        }
      },
      {
        cue: ["Is here okay?", "Di sini boleh?", "Di sini boleh?"],
        reply: ["Yes, I’ll get out here. Thanks.", "Ya, saya turun sini. Terima kasih.", "Iya, saya turun di sini. Terima kasih."],
        hint: {
          ms: "Turun sini is a short spoken way to say you’ll get out here.",
          id: "Saya turun di sini tells the driver this is your stop."
        }
      }
    ]
  },
  {
    id: "drinks",
    title: "Order a drink",
    goal: "Ask for iced tea with less sugar",
    partner: "Drinks seller",
    tip: {
      ms: "Teh ais puts the drink first and ice second. Ask for kurang manis if you prefer it less sweet.",
      id: "Es teh puts ice before the drink. Gulanya sedikit saja asks for just a little sugar."
    },
    mission: "Order a hot drink instead and say how sweet you want it.",
    turns: [
      {
        cue: ["What would you like to drink?", "Nak minum apa?", "Mau minum apa?"],
        reply: ["One iced tea, please.", "Teh ais satu, ya.", "Es teh satu, ya."],
        hint: {
          ms: "Start with teh ais. Satu tells the seller you want one.",
          id: "Start with es teh, then add satu for one."
        }
      },
      {
        cue: ["With milk?", "Nak susu?", "Pakai susu?"],
        reply: ["No milk, please.", "Tak nak susu, ya.", "Tanpa susu, ya."],
        hint: {
          ms: "Tak nak means “don’t want”. Put susu after it to leave out milk.",
          id: "Tanpa means “without”. Follow it with the ingredient to leave out."
        }
      },
      {
        cue: ["How sweet?", "Nak manis macam mana?", "Mau semanis apa?"],
        reply: ["Less sweet, please.", "Kurang manis, ya.", "Gulanya sedikit saja, ya."],
        hint: {
          ms: "Kurang means “less” and manis means “sweet”.",
          id: "Gulanya refers to the sugar. Sedikit saja means “just a little”."
        }
      },
      {
        cue: ["Would you like a straw?", "Nak penyedut minuman?", "Mau pakai sedotan?"],
        reply: ["No need, thanks.", "Tak payah, terima kasih.", "Nggak usah, terima kasih."],
        hint: {
          ms: "Tak payah means “no need”. Add a warm thank-you when declining.",
          id: "Nggak usah is a casual “no need”. Tidak usah is a more formal option."
        }
      }
    ]
  },
  {
    id: "shop",
    title: "Try on a shirt",
    goal: "Ask for a different size and colour",
    partner: "Shop assistant",
    tip: {
      ms: "Use yang to pick one item from a group. Yang biru means “the blue one” and yang kecil means “the small one”.",
      id: "Use yang to pick out an item. Yang biru means “the blue one”. Add lebih before kecil to ask for a smaller one."
    },
    mission: "Find a shirt you like and ask to try it in a larger size.",
    turns: [
      {
        cue: ["What are you looking for?", "Cari apa?", "Sedang cari apa?"],
        reply: ["I’m looking for a shirt.", "Saya cari kemeja.", "Saya cari kemeja."],
        hint: {
          ms: "Use saya cari before the item. Kemeja is a shirt with a collar.",
          id: "Saya cari tells the assistant what you’re looking for. Kemeja means a collared shirt."
        }
      },
      {
        cue: ["What colour would you like?", "Nak warna apa?", "Mau warna apa?"],
        reply: ["Do you have a blue one?", "Ada yang biru tak?", "Ada yang biru?"],
        hint: {
          ms: "Frame yang biru with ada and tak? to ask if it’s available.",
          id: "Start with ada and add yang biru to ask about a blue one."
        }
      },
      {
        cue: ["Yes, how about this one?", "Ada, macam mana dengan yang ini?", "Ada, bagaimana kalau yang ini?"],
        reply: ["Can I try it on?", "Boleh saya cuba?", "Boleh saya coba?"],
        hint: {
          ms: "Boleh saya asks permission. Cuba means “try”.",
          id: "Use boleh saya for permission and coba for “try”."
        }
      },
      {
        cue: ["Does it fit?", "Saiznya sesuai tak?", "Ukurannya pas?"],
        reply: ["It’s too big. Is there a smaller one?", "Terlalu besar. Ada yang lebih kecil?", "Terlalu besar. Ada yang lebih kecil?"],
        hint: {
          ms: "Terlalu besar means “too big”. Lebih kecil asks for something smaller.",
          id: "Terlalu means “too”. Use lebih kecil for smaller or lebih besar for bigger."
        }
      },
      {
        cue: ["Here’s a smaller one.", "Ini yang lebih kecil.", "Ini yang lebih kecil."],
        reply: ["This one fits. I’ll take it.", "Yang ini muat. Saya ambil yang ini.", "Yang ini pas. Saya ambil yang ini."],
        hint: {
          ms: "Muat means it fits. Saya ambil yang ini confirms your choice.",
          id: "Pas means it fits just right. Saya ambil means “I’ll take it”."
        }
      }
    ]
  },
  {
    id: "plans",
    title: "Make plans",
    goal: "Agree on a time and place to meet a friend",
    partner: "Friend",
    tip: {
      ms: "With a friend, jom suggests doing something together. Kalau gives you a way to suggest another time.",
      id: "With a friend, yuk can turn an activity into an invitation. Gimana kalau means “how about”."
    },
    mission: "Invite a friend to lunch and suggest a different meeting place.",
    turns: [
      {
        cue: ["Are you free tomorrow?", "Esok ada masa tak?", "Besok ada waktu nggak?"],
        reply: ["Yes, after work.", "Ada, lepas kerja.", "Ada, setelah kerja."],
        hint: {
          ms: "Echo ada to say you have time. Lepas kerja means “after work”.",
          id: "Echo ada to say you have time. Setelah means “after”."
        }
      },
      {
        cue: ["Let’s have dinner together.", "Jom makan malam sama-sama.", "Makan malam bareng, yuk."],
        reply: ["Sure. What time?", "Boleh. Pukul berapa?", "Boleh. Jam berapa?"],
        hint: {
          ms: "Accept with boleh. Ask for the time with pukul berapa?",
          id: "Accept with boleh. Ask for the time with jam berapa?"
        }
      },
      {
        cue: ["Is six okay?", "Pukul enam boleh?", "Jam enam bisa?"],
        reply: ["How about seven?", "Kalau pukul tujuh, boleh?", "Gimana kalau jam tujuh?"],
        hint: {
          ms: "Start with kalau, give your time and end with boleh?",
          id: "Gimana kalau is a casual way to suggest another time."
        }
      },
      {
        cue: ["Sure. Where shall we meet?", "Boleh. Kita jumpa di mana?", "Bisa. Kita ketemu di mana?"],
        reply: ["Let’s meet at the station.", "Kita jumpa di stesen.", "Kita ketemu di stasiun."],
        hint: {
          ms: "Kita includes your friend. Add the meeting place after jumpa di.",
          id: "Kita includes your friend. Ketemu is a conversational way to say “meet”."
        }
      },
      {
        cue: ["See you tomorrow!", "Jumpa esok!", "Sampai besok!"],
        reply: ["See you at seven!", "Jumpa pukul tujuh!", "Sampai ketemu jam tujuh!"],
        hint: {
          ms: "Use jumpa followed by a time to close with a reminder.",
          id: "Sampai ketemu means “see you”. Follow it with the time you agreed on."
        }
      }
    ]
  },
  {
    id: "help",
    title: "Find a lost bag",
    goal: "Describe a missing bag and ask for help",
    partner: "Information desk staff",
    tip: {
      ms: "Beg saya means “my bag”. Put a colour after the noun to describe it, as in beg hitam for a black bag.",
      id: "Tas saya means “my bag”. In tas saya hilang, hilang tells the listener that it’s missing."
    },
    mission: "Describe a bag you own and say where you last saw it.",
    turns: [
      {
        cue: ["How can I help?", "Apa yang boleh saya bantu?", "Ada yang bisa saya bantu?"],
        reply: ["My bag is missing.", "Beg saya hilang.", "Tas saya hilang."],
        hint: {
          ms: "Say beg saya for “my bag”. Add hilang to report it missing.",
          id: "Put saya after tas for “my bag”. End with hilang for “missing”."
        }
      },
      {
        cue: ["What does it look like?", "Macam mana rupa beg itu?", "Seperti apa tasnya?"],
        reply: ["It’s small and black.", "Beg itu kecil dan hitam.", "Tasnya kecil dan hitam."],
        hint: {
          ms: "Join kecil for small and hitam for black with dan.",
          id: "Tasnya refers back to the bag. Link the two details with dan."
        }
      },
      {
        cue: ["Where did you last see it?", "Kali terakhir nampak di mana?", "Terakhir lihat di mana?"],
        reply: ["On a chair near the entrance.", "Atas kerusi dekat pintu masuk.", "Di atas kursi dekat pintu masuk."],
        hint: {
          ms: "Atas kerusi means “on a chair”. Pintu masuk is the entrance.",
          id: "Di atas kursi means “on a chair”. Add dekat for a nearby landmark."
        }
      },
      {
        cue: ["Is this your bag?", "Ini beg awak?", "Ini tas Anda?"],
        reply: ["No. Could you help me look for it?", "Bukan. Boleh tolong saya cari?", "Bukan. Bisa bantu saya cari?"],
        hint: {
          ms: "Bukan rejects a mistaken identity. Boleh tolong saya asks for help.",
          id: "Bukan rules out the wrong item. Bisa bantu saya asks for help."
        }
      },
      {
        cue: ["Of course. Let’s look together.", "Boleh. Jom cari sama-sama.", "Tentu. Ayo kita cari bersama."],
        reply: ["Thanks. Let’s start at the entrance.", "Terima kasih. Kita mula di pintu masuk.", "Terima kasih. Kita mulai di pintu masuk."],
        hint: {
          ms: "Kita mula di suggests a place for both of you to start.",
          id: "Kita mulai di suggests a place to begin looking together."
        }
      }
    ]
  }
];
