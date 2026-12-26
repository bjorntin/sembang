// Keys are the spoken words used to build each scene’s practice sentences.
// Alternate answers use the same words and preserve the English meaning.
export const vocabulary = {
  ms: {
    greet: {
      words: {
        apa: "what", khabar: "news / well-being", hari: "day", ini: "this",
        awak: "you", dah: "already", makan: "eat", saya: "I / me", belum: "not yet"
      },
      sentences: [
        {
          en: "How are you today?",
          text: "Apa khabar hari ini?",
          tip: "Add hari ini, literally “this day”, to a greeting.",
          also: ["Hari ini apa khabar?"]
        },
        {
          en: "Have you eaten?",
          text: "Awak dah makan?",
          tip: "Put dah before an action to ask if it has happened yet.",
          also: ["Dah makan, awak?"]
        },
        {
          en: "I haven’t eaten yet.",
          text: "Saya belum makan.",
          tip: "Belum goes before the action you haven’t done yet."
        }
      ]
    },
    food: {
      words: {
        saya: "I / me", nak: "want", nasi: "cooked rice", goreng: "fried",
        boleh: "can", tambah: "add", telur: "egg", makan: "eat", sini: "here"
      },
      sentences: [
        {
          en: "I’d like fried rice.",
          text: "Saya nak nasi goreng.",
          tip: "Start an order with saya nak. Put goreng after the food."
        },
        {
          en: "Can you add an egg?",
          text: "Boleh tambah telur?",
          tip: "Boleh before an action turns it into a request."
        },
        {
          en: "I’d like to eat here.",
          text: "Saya nak makan sini.",
          tip: "At a stall, makan sini is a short way to say you’re dining in."
        }
      ]
    },
    repeat: {
      words: {
        maaf: "sorry", boleh: "can", ulang: "repeat", cakap: "speak", perlahan: "slowly",
        sikit: "a little", saya: "I / me", tak: "not", faham: "understand"
      },
      sentences: [
        {
          en: "Sorry, could you repeat that?",
          text: "Maaf, boleh ulang?",
          tip: "Maaf softens an interruption. Boleh introduces the request."
        },
        {
          en: "Could you speak a little slower?",
          text: "Boleh cakap perlahan sikit?",
          tip: "Perlahan sikit asks for a small change in speaking speed."
        },
        {
          en: "I don’t understand.",
          text: "Saya tak faham.",
          tip: "Tak goes directly before the verb you want to make negative."
        }
      ]
    },
    prices: {
      words: {
        berapa: "how much", harga: "price", mangga: "mango", ini: "this",
        saya: "I / me", nak: "want", dua: "two", bayar: "pay", tunai: "cash"
      },
      sentences: [
        {
          en: "How much is this mango?",
          text: "Berapa harga mangga ini?",
          tip: "Harga goes before the item. Ini follows the item you’re pointing to.",
          also: ["Harga mangga ini berapa?"]
        },
        {
          en: "I’d like two.",
          text: "Saya nak dua.",
          tip: "When the seller knows the item, you can finish with the quantity."
        },
        {
          en: "I’ll pay in cash.",
          text: "Saya bayar tunai.",
          tip: "Name the way you’ll pay after bayar."
        }
      ]
    },
    directions: {
      words: {
        stesen: "station", di: "at / in", mana: "where", jalan: "walk",
        terus: "straight ahead", ke: "to", bank: "bank", belok: "turn", kiri: "left"
      },
      sentences: [
        {
          en: "Where’s the station?",
          text: "Stesen di mana?",
          tip: "Di mana asks for a location. You can put the place name first.",
          also: ["Di mana stesen?"]
        },
        {
          en: "Walk straight to the bank.",
          text: "Jalan terus ke bank.",
          tip: "Jalan terus gives the direction. Ke introduces the destination."
        },
        {
          en: "Turn left at the bank.",
          text: "Belok kiri di bank.",
          tip: "Say which way after belok. Use di for the landmark.",
          also: ["Di bank, belok kiri."]
        }
      ]
    },
    ride: {
      words: {
        saya: "I / me", nak: "want", ke: "to", pasar: "market",
        boleh: "can", berhenti: "stop", di: "at / in", sini: "here", turun: "get out"
      },
      sentences: [
        {
          en: "I’d like to go to the market.",
          text: "Saya nak ke pasar.",
          tip: "Nak ke followed by a place is a quick way to give your destination."
        },
        {
          en: "Could you stop here?",
          text: "Boleh berhenti di sini?",
          tip: "Boleh makes a request. Di sini tells the driver where to stop.",
          also: ["Di sini boleh berhenti?"]
        },
        {
          en: "I’ll get out here.",
          text: "Saya turun di sini.",
          tip: "Use turun when you leave a vehicle.",
          also: ["Di sini saya turun."]
        }
      ]
    },
    drinks: {
      words: {
        saya: "I / me", nak: "want", teh: "tea", ais: "ice", ini: "this",
        terlalu: "too / overly", manis: "sweet", tanpa: "without", gula: "sugar"
      },
      sentences: [
        {
          en: "I’d like iced tea.",
          text: "Saya nak teh ais.",
          tip: "Name the drink first, then add ais for an iced drink."
        },
        {
          en: "This tea is too sweet.",
          text: "Teh ini terlalu manis.",
          tip: "Put terlalu before the quality that’s excessive."
        },
        {
          en: "I’d like tea without sugar.",
          text: "Saya nak teh tanpa gula.",
          tip: "Follow tanpa with the ingredient to leave out."
        }
      ]
    },
    shop: {
      words: {
        boleh: "can", cuba: "try on", kemeja: "shirt", ini: "this", terlalu: "too / overly",
        besar: "big", ada: "available", yang: "the one that’s", kecil: "small"
      },
      sentences: [
        {
          en: "Can I try on this shirt?",
          text: "Boleh cuba kemeja ini?",
          tip: "Ask permission with boleh, then say what you’d like to try.",
          also: ["Kemeja ini boleh cuba?"]
        },
        {
          en: "This shirt is too big.",
          text: "Kemeja ini terlalu besar.",
          tip: "Start with kemeja ini. Terlalu before besar means it’s too big."
        },
        {
          en: "Do you have a small one?",
          text: "Ada yang kecil?",
          tip: "Use yang plus a description in place of repeating the item."
        }
      ]
    },
    plans: {
      words: {
        kita: "we, including you", jumpa: "meet", esok: "tomorrow", pukul: "o’clock",
        berapa: "what number", lepas: "after", kerja: "work", tujuh: "seven", boleh: "okay"
      },
      sentences: [
        {
          en: "Let’s meet tomorrow.",
          text: "Kita jumpa esok.",
          tip: "Kita includes the person you’re inviting. Esok sets the day.",
          also: ["Esok kita jumpa."]
        },
        {
          en: "What time are we meeting?",
          text: "Kita jumpa pukul berapa?",
          tip: "Keep pukul berapa together to ask for a clock time.",
          also: ["Pukul berapa kita jumpa?"]
        },
        {
          en: "Let’s meet after work.",
          text: "Kita jumpa lepas kerja.",
          tip: "Lepas plus an activity tells you when to meet.",
          also: ["Lepas kerja kita jumpa."]
        },
        {
          en: "Is seven o’clock okay?",
          text: "Pukul tujuh boleh?",
          tip: "Suggest a time and add boleh to check it works.",
          also: ["Boleh pukul tujuh?"]
        }
      ]
    },
    help: {
      words: {
        beg: "bag", saya: "I / me / my", hilang: "missing", itu: "that", kecil: "small",
        dan: "and", hitam: "black", boleh: "can", tolong: "help"
      },
      sentences: [
        {
          en: "My bag is missing.",
          text: "Beg saya hilang.",
          tip: "Put the owner after the object. Beg saya means “my bag”."
        },
        {
          en: "That bag is small and black.",
          text: "Beg itu kecil dan hitam.",
          tip: "Start with the bag, then join its two features with dan.",
          also: ["Beg itu hitam dan kecil."]
        },
        {
          en: "Could you help me?",
          text: "Boleh tolong saya?",
          tip: "Put saya after tolong to say who needs help."
        }
      ]
    }
  },
  id: {
    greet: {
      words: {
        apa: "what", kabar: "news / well-being", hari: "day", ini: "this",
        kamu: "you", sudah: "already", makan: "eat", saya: "I / me", belum: "not yet"
      },
      sentences: [
        {
          en: "How are you today?",
          text: "Apa kabar hari ini?",
          tip: "Follow apa kabar with hari ini to ask about today.",
          also: ["Hari ini apa kabar?"]
        },
        {
          en: "Have you eaten?",
          text: "Kamu sudah makan?",
          tip: "With a friend, put kamu first and sudah before the action.",
          also: ["Sudah makan, kamu?"]
        },
        {
          en: "I haven’t eaten yet.",
          text: "Saya belum makan.",
          tip: "Belum before a verb means the action hasn’t happened yet."
        }
      ]
    },
    food: {
      words: {
        saya: "I / me", mau: "want", nasi: "cooked rice", goreng: "fried",
        bisa: "can", tambah: "add", telur: "egg", dibungkus: "packed to go", tolong: "please"
      },
      sentences: [
        {
          en: "I’d like fried rice.",
          text: "Saya mau nasi goreng.",
          tip: "Say what you want after saya mau. Goreng follows the food."
        },
        {
          en: "Can you add an egg?",
          text: "Bisa tambah telur?",
          tip: "Ask with bisa, then say what to add after tambah."
        },
        {
          en: "Could you please pack it to go?",
          text: "Bisa tolong dibungkus?",
          tip: "Tolong makes the request polite. Dibungkus asks for takeaway."
        }
      ]
    },
    repeat: {
      words: {
        maaf: "sorry", bisa: "can", diulangi: "be repeated", bicara: "speak",
        lebih: "more", pelan: "slowly", saya: "I / me", tidak: "not", paham: "understand"
      },
      sentences: [
        {
          en: "Sorry, could you repeat that?",
          text: "Maaf, bisa diulangi?",
          tip: "Say maaf to interrupt politely. Bisa diulangi asks for a repeat."
        },
        {
          en: "Could you speak more slowly?",
          text: "Bisa bicara lebih pelan?",
          tip: "Put lebih before pelan to ask for a slower pace."
        },
        {
          en: "I don’t understand.",
          text: "Saya tidak paham.",
          tip: "Put tidak before paham to say you don’t understand."
        }
      ]
    },
    prices: {
      words: {
        berapa: "how much", harga: "price", mangga: "mango", ini: "this",
        saya: "I / me", mau: "want", dua: "two", bayar: "pay", tunai: "cash"
      },
      sentences: [
        {
          en: "How much is this mango?",
          text: "Berapa harga mangga ini?",
          tip: "Say harga before the item. Ini follows the item you’re pointing to.",
          also: ["Harga mangga ini berapa?"]
        },
        {
          en: "I’d like two.",
          text: "Saya mau dua.",
          tip: "After saya mau, give just the number if the seller knows the item."
        },
        {
          en: "I’ll pay in cash.",
          text: "Saya bayar tunai.",
          tip: "Put the payment method after bayar."
        }
      ]
    },
    directions: {
      words: {
        stasiun: "station", di: "at / in", mana: "where", jalan: "walk",
        lurus: "straight ahead", ke: "to", bank: "bank", belok: "turn", kiri: "left"
      },
      sentences: [
        {
          en: "Where’s the station?",
          text: "Stasiun di mana?",
          tip: "Keep di mana together when you ask where a place is.",
          also: ["Di mana stasiun?"]
        },
        {
          en: "Walk straight to the bank.",
          text: "Jalan lurus ke bank.",
          tip: "Jalan lurus gives the direction. Ke introduces the destination."
        },
        {
          en: "Turn left at the bank.",
          text: "Belok kiri di bank.",
          tip: "Give the direction after belok and the landmark after di.",
          also: ["Di bank, belok kiri."]
        }
      ]
    },
    ride: {
      words: {
        saya: "I / me", mau: "want", ke: "to", pasar: "market",
        bisa: "can", berhenti: "stop", di: "at / in", sini: "here", turun: "get out"
      },
      sentences: [
        {
          en: "I’d like to go to the market.",
          text: "Saya mau ke pasar.",
          tip: "Give the destination right after mau ke."
        },
        {
          en: "Could you stop here?",
          text: "Bisa berhenti di sini?",
          tip: "Start with bisa for a request. Di sini names the stopping point.",
          also: ["Di sini bisa berhenti?"]
        },
        {
          en: "I’ll get out here.",
          text: "Saya turun di sini.",
          tip: "Say turun when you get out of a car or off a bus.",
          also: ["Di sini saya turun."]
        }
      ]
    },
    drinks: {
      words: {
        saya: "I / me", mau: "want", es: "ice", teh: "tea", ini: "this",
        terlalu: "too / overly", manis: "sweet", tanpa: "without", gula: "sugar"
      },
      sentences: [
        {
          en: "I’d like iced tea.",
          text: "Saya mau es teh.",
          tip: "For an iced drink, put es before the drink name."
        },
        {
          en: "This tea is too sweet.",
          text: "Teh ini terlalu manis.",
          tip: "Put terlalu before manis when the sweetness is excessive."
        },
        {
          en: "I’d like tea without sugar.",
          text: "Saya mau teh tanpa gula.",
          tip: "Use tanpa before the ingredient you want left out."
        }
      ]
    },
    shop: {
      words: {
        boleh: "can / may", coba: "try on", kemeja: "shirt", ini: "this", terlalu: "too / overly",
        besar: "big", ada: "available", yang: "the one that’s", kecil: "small"
      },
      sentences: [
        {
          en: "Can I try on this shirt?",
          text: "Boleh coba kemeja ini?",
          tip: "Boleh asks permission. Name the item after coba.",
          also: ["Kemeja ini boleh coba?"]
        },
        {
          en: "This shirt is too big.",
          text: "Kemeja ini terlalu besar.",
          tip: "Start with kemeja ini. Add terlalu before the size."
        },
        {
          en: "Do you have a small one?",
          text: "Ada yang kecil?",
          tip: "Yang plus a description stands in for the item you’ve just mentioned."
        }
      ]
    },
    plans: {
      words: {
        kita: "we, including you", ketemu: "meet", besok: "tomorrow", jam: "o’clock",
        berapa: "what number", setelah: "after", kerja: "work", tujuh: "seven", bisa: "possible"
      },
      sentences: [
        {
          en: "Let’s meet tomorrow.",
          text: "Kita ketemu besok.",
          tip: "Kita includes the other person. Ketemu is a casual way to say “meet”.",
          also: ["Besok kita ketemu."]
        },
        {
          en: "What time are we meeting?",
          text: "Kita ketemu jam berapa?",
          tip: "Jam berapa asks for the time. It can start or end this question.",
          also: ["Jam berapa kita ketemu?"]
        },
        {
          en: "Let’s meet after work.",
          text: "Kita ketemu setelah kerja.",
          tip: "Put setelah before the activity you’ll finish first.",
          also: ["Setelah kerja kita ketemu."]
        },
        {
          en: "Is seven o’clock okay?",
          text: "Jam tujuh bisa?",
          tip: "Give the time and add bisa to see if your friend can make it.",
          also: ["Bisa jam tujuh?"]
        }
      ]
    },
    help: {
      words: {
        tas: "bag", saya: "I / me / my", hilang: "missing", itu: "that", kecil: "small",
        dan: "and", hitam: "black", bisa: "can", bantu: "help"
      },
      sentences: [
        {
          en: "My bag is missing.",
          text: "Tas saya hilang.",
          tip: "The owner comes after the item. Tas saya means “my bag”."
        },
        {
          en: "That bag is small and black.",
          text: "Tas itu kecil dan hitam.",
          tip: "Put itu after tas, then join the two details with dan.",
          also: ["Tas itu hitam dan kecil."]
        },
        {
          en: "Could you help me?",
          text: "Bisa bantu saya?",
          tip: "Ask with bisa. The person who needs help follows bantu."
        }
      ]
    }
  }
};
