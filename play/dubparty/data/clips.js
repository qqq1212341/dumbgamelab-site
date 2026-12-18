/* 더빙 파티 — 클립 데이터(tools/guide-tts.mjs 가 다시 쓴다) */
window.CLIPS_DATA = {
  "_doc": "클립 목록 — 대사 시각(초)은 원음 가이드(일레븐랩스) 길이에서 잰 값(tools/guide-tts.mjs 가 굽고 적는다). 배경 = 그림 컷 타임라인(cuts). 원음 = assets/clips/<id>/<line>.mp3. 스크립트로 싣는다(fetch 없이 — file:// 촬영·앱 번들에서도 읽힌다). gap = 배역을 누가 맡아도 어긋나게 되는 장치 한 줄(기획 v2 §11 웃음 설계) — 쇼츠 훅(marketing/shortform/eps.json hook)이 안 나오는 클립은 빼거나 고친다",
  "clips": [
    {
      "id": "cake",
      "title": "케이크 사건",
      "gap": "탐정이 범인이다 — 수사한다면서 증거(케이크)를 먹고 있다",
      "dur": 12,
      "roles": [
        {
          "id": "cat",
          "name": "탐정 고양이",
          "short": "고양이",
          "portrait": {
            "img": "cut3",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "penguin",
          "name": "요리사 펭귄",
          "short": "펭귄",
          "portrait": {
            "img": "cut2",
            "x": 50,
            "y": 25
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "cut1",
          "vid": "cut1"
        },
        {
          "t": 3.75,
          "img": "cut3",
          "vid": "cut3"
        },
        {
          "t": 5.67,
          "img": "cut2",
          "vid": "cut2"
        },
        {
          "t": 7.88,
          "img": "cut3",
          "vid": "cut3"
        },
        {
          "t": 9.66,
          "img": "cut2",
          "vid": "cut2"
        },
        {
          "t": 10.59,
          "img": "cut4",
          "vid": "cut4"
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "cat",
          "text": "음… 여기서 달콤한 냄새가 나는데요?",
          "start": 0.2,
          "end": 2.33
        },
        {
          "id": "l2",
          "role": "penguin",
          "text": "내 케이크에 손대지 마!",
          "start": 2.45,
          "end": 3.67
        },
        {
          "id": "l3",
          "role": "cat",
          "text": "진정하세요. 저는 수사 중이에요.",
          "start": 3.8,
          "end": 5.61
        },
        {
          "id": "l4",
          "role": "penguin",
          "text": "수염에 크림 묻었거든?!",
          "start": 5.73,
          "end": 7.82
        },
        {
          "id": "l5",
          "role": "cat",
          "text": "이건… 증거 보관이에요.",
          "start": 7.95,
          "end": 9.6
        },
        {
          "id": "l6",
          "role": "penguin",
          "text": "증거를 먹어?!",
          "start": 9.72,
          "end": 10.53
        },
        {
          "id": "l7",
          "role": "cat",
          "text": "맛도 증거예요.",
          "start": 10.65,
          "end": 11.75
        }
      ]
    },
    {
      "id": "envelope",
      "title": "사모님의 돈봉투",
      "gap": "돈봉투를 거절하는 대신 흥정한다 — 받는 쪽이 더 뻔뻔하다",
      "dur": 14,
      "roles": [
        {
          "id": "flamingo",
          "name": "재벌 사모님",
          "short": "사모님",
          "voice": "ksaI0TCD9BstzEzlxj4q",
          "portrait": {
            "img": "m2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "cat",
          "name": "가난한 고양이",
          "short": "고양이",
          "voice": "ZJCNdZEjYwkOElxugmW2",
          "portrait": {
            "img": "m3",
            "x": 45,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "m1",
          "vid": "m1"
        },
        {
          "line": "l2",
          "img": "m3",
          "vid": "m3",
          "t": 2.92
        },
        {
          "line": "l3",
          "img": "m2",
          "vid": "m2",
          "t": 5.32
        },
        {
          "line": "l4",
          "img": "m3",
          "vid": "m3",
          "t": 6.93
        },
        {
          "line": "l5",
          "img": "m2",
          "vid": "m2",
          "t": 8.68
        },
        {
          "line": "l6",
          "img": "m4",
          "vid": "m4",
          "t": 10.43
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "flamingo",
          "text": "이 봉투 받고, 우리 아들 만나지 마.",
          "start": 0.2,
          "end": 2.85
        },
        {
          "id": "l2",
          "role": "cat",
          "text": "사모님… 저를 돈으로 보세요?",
          "start": 2.97,
          "end": 5.25
        },
        {
          "id": "l3",
          "role": "flamingo",
          "text": "두 배로 넣었어.",
          "start": 5.37,
          "end": 6.86
        },
        {
          "id": "l4",
          "role": "cat",
          "text": "…혹시 카드도 되나요?",
          "start": 6.98,
          "end": 8.61
        },
        {
          "id": "l5",
          "role": "flamingo",
          "text": "지금 흥정하니?!",
          "start": 8.73,
          "end": 10.36
        },
        {
          "id": "l6",
          "role": "cat",
          "text": "아드님은 제가 잘 모실게요. 봉투도요!",
          "start": 10.48,
          "end": 13.73
        }
      ]
    },
    {
      "id": "interview",
      "title": "면접 대참사",
      "gap": "직군이 어긋났다 — 드래곤 잡던 용사가 회계팀 면접을 본다",
      "dur": 14.7,
      "roles": [
        {
          "id": "alien",
          "name": "면접관 외계인",
          "short": "외계인",
          "voice": "jB1Cifc2UQbq1gR3wnb0",
          "portrait": {
            "img": "i3",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "hamster",
          "name": "지원자 햄스터",
          "short": "햄스터",
          "voice": "m3gJBS8OofDJfycyA2Ip",
          "portrait": {
            "img": "i2",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "i1",
          "vid": "i1"
        },
        {
          "line": "l2",
          "img": "i2",
          "vid": "i2",
          "t": 1.8
        },
        {
          "line": "l3",
          "img": "i3",
          "vid": "i3",
          "t": 4.29
        },
        {
          "line": "l4",
          "img": "i2",
          "vid": "i2",
          "t": 5.85
        },
        {
          "line": "l5",
          "img": "i3",
          "vid": "i3",
          "t": 7.83
        },
        {
          "line": "l6",
          "img": "i2",
          "vid": "i2",
          "t": 10.04
        },
        {
          "line": "l7",
          "img": "i4",
          "vid": "i4",
          "t": 11.79
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "alien",
          "text": "자기소개 해 보세요.",
          "start": 0.2,
          "end": 1.73
        },
        {
          "id": "l2",
          "role": "hamster",
          "text": "용사 햄찌! 드래곤 세 마리 잡았습니다!",
          "start": 1.85,
          "end": 4.22
        },
        {
          "id": "l3",
          "role": "alien",
          "text": "…여긴 회계팀인데요?",
          "start": 4.34,
          "end": 5.78
        },
        {
          "id": "l4",
          "role": "hamster",
          "text": "숫자도 베어 드리겠습니다!",
          "start": 5.9,
          "end": 7.76
        },
        {
          "id": "l5",
          "role": "alien",
          "text": "갑옷은 왜 입고 오셨어요?",
          "start": 7.88,
          "end": 9.97
        },
        {
          "id": "l6",
          "role": "hamster",
          "text": "정장이 이것뿐이라서요.",
          "start": 10.09,
          "end": 11.72
        },
        {
          "id": "l7",
          "role": "alien",
          "text": "합격. 내일부터 경비팀.",
          "start": 11.84,
          "end": 14.49
        }
      ]
    },
    {
      "id": "delivery",
      "title": "거북이 택배",
      "gap": "당일 배송이 1년 걸렸다 — 우유가 치즈가 됐는데 배달부는 당당하다",
      "dur": 11.8,
      "roles": [
        {
          "id": "turtle",
          "name": "택배 기사 거북",
          "short": "거북",
          "voice": "aurnUodFzOtofecLd3T1",
          "portrait": {
            "img": "d2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "dog",
          "name": "경비원 강아지",
          "short": "강아지",
          "voice": "s07IwTCOrCDCaETjUVjx",
          "portrait": {
            "img": "d3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "d1",
          "vid": "d1"
        },
        {
          "line": "l2",
          "img": "d3",
          "vid": "d3",
          "t": 1.71
        },
        {
          "line": "l3",
          "img": "d2",
          "vid": "d2",
          "t": 3.69
        },
        {
          "line": "l4",
          "img": "d3",
          "vid": "d3",
          "t": 5.2
        },
        {
          "line": "l5",
          "img": "d2",
          "vid": "d2",
          "t": 7.27
        },
        {
          "line": "l6",
          "img": "d4",
          "vid": "d4",
          "t": 8.64
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "turtle",
          "text": "택배… 왔어요…",
          "start": 0.2,
          "end": 1.64
        },
        {
          "id": "l2",
          "role": "dog",
          "text": "할아버지, 어디 택배요?",
          "start": 1.76,
          "end": 3.62
        },
        {
          "id": "l3",
          "role": "turtle",
          "text": "당일 배송… 이야.",
          "start": 3.74,
          "end": 5.13
        },
        {
          "id": "l4",
          "role": "dog",
          "text": "송장 날짜가 작년인데요?",
          "start": 5.25,
          "end": 7.2
        },
        {
          "id": "l5",
          "role": "turtle",
          "text": "그날 출발했지.",
          "start": 7.32,
          "end": 8.57
        },
        {
          "id": "l6",
          "role": "dog",
          "text": "이거 우유잖아요!",
          "start": 8.69,
          "end": 9.99
        },
        {
          "id": "l7",
          "role": "turtle",
          "text": "이제 치즈야. 사인해.",
          "start": 10.11,
          "end": 11.5
        }
      ]
    },
    {
      "id": "gym",
      "title": "PT 첫날",
      "gap": "운동하러 와서 안 한다 — 회원은 스쿼트 두 개, 트레이너도 같이 넘어간다",
      "dur": 14.2,
      "roles": [
        {
          "id": "dog",
          "name": "트레이너 강아지",
          "short": "강아지",
          "voice": "s07IwTCOrCDCaETjUVjx",
          "portrait": {
            "img": "g2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "penguin",
          "name": "회원 펭귄",
          "short": "펭귄",
          "voice": "jB1Cifc2UQbq1gR3wnb0",
          "portrait": {
            "img": "g3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "g1",
          "vid": "g1"
        },
        {
          "line": "l2",
          "img": "g3",
          "vid": "g3",
          "t": 2.31
        },
        {
          "line": "l3",
          "img": "g2",
          "vid": "g2",
          "t": 4.38
        },
        {
          "line": "l4",
          "img": "g3",
          "vid": "g3",
          "t": 6.45
        },
        {
          "line": "l5",
          "img": "g2",
          "vid": "g2",
          "t": 8.61
        },
        {
          "line": "l6",
          "img": "g4",
          "vid": "g4",
          "t": 10.17
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "dog",
          "text": "회원님, 목표가 뭐예요?",
          "start": 0.2,
          "end": 2.24
        },
        {
          "id": "l2",
          "role": "penguin",
          "text": "식스팩이요. 한 달 안에요.",
          "start": 2.36,
          "end": 4.31
        },
        {
          "id": "l3",
          "role": "dog",
          "text": "좋아요! 스쿼트 백 개!",
          "start": 4.43,
          "end": 6.38
        },
        {
          "id": "l4",
          "role": "penguin",
          "text": "하나, 둘… 여기까지요.",
          "start": 6.5,
          "end": 8.54
        },
        {
          "id": "l5",
          "role": "dog",
          "text": "두 개 했잖아요!",
          "start": 8.66,
          "end": 10.1
        },
        {
          "id": "l6",
          "role": "penguin",
          "text": "식스팩은 편의점에서 살게요.",
          "start": 10.22,
          "end": 12.54
        },
        {
          "id": "l7",
          "role": "dog",
          "text": "제 것도 하나만요.",
          "start": 12.66,
          "end": 13.91
        }
      ]
    },
    {
      "id": "birth",
      "title": "출생의 비밀",
      "gap": "종이 다른 가족 — 햄스터 아들과 플라밍고 엄마가 «친자 아님»에 충격받는 척한다",
      "dur": 15.2,
      "roles": [
        {
          "id": "flamingo",
          "name": "재벌 사모님",
          "short": "사모님",
          "voice": "ksaI0TCD9BstzEzlxj4q",
          "portrait": {
            "img": "b2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "hamster",
          "name": "막내아들 햄스터",
          "short": "햄스터",
          "voice": "m3gJBS8OofDJfycyA2Ip",
          "portrait": {
            "img": "b3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "b1",
          "vid": "b1"
        },
        {
          "line": "l1",
          "img": "b2",
          "vid": "b2",
          "t": 0.15
        },
        {
          "line": "l2",
          "img": "b3",
          "vid": "b3",
          "t": 1.76
        },
        {
          "line": "l3",
          "img": "b2",
          "vid": "b2",
          "t": 3.78
        },
        {
          "line": "l4",
          "img": "b3",
          "vid": "b3",
          "t": 5.29
        },
        {
          "line": "l5",
          "img": "b2",
          "vid": "b2",
          "t": 8.15
        },
        {
          "line": "l6",
          "img": "b3",
          "vid": "b3",
          "t": 9.52
        },
        {
          "line": "l7",
          "img": "b2",
          "vid": "b2",
          "t": 11.31
        },
        {
          "line": "l8",
          "img": "b4",
          "vid": "b4",
          "t": 13.47
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "flamingo",
          "text": "넌 내 친아들이 아니야.",
          "start": 0.2,
          "end": 1.69
        },
        {
          "id": "l2",
          "role": "hamster",
          "text": "어머니, 그걸 지금 말해요?",
          "start": 1.81,
          "end": 3.71
        },
        {
          "id": "l3",
          "role": "flamingo",
          "text": "충격이 크겠지.",
          "start": 3.83,
          "end": 5.22
        },
        {
          "id": "l4",
          "role": "hamster",
          "text": "저 햄스터예요. 어머니는 플라밍고고요.",
          "start": 5.34,
          "end": 8.08
        },
        {
          "id": "l5",
          "role": "flamingo",
          "text": "언제부터 알았니?",
          "start": 8.2,
          "end": 9.45
        },
        {
          "id": "l6",
          "role": "hamster",
          "text": "다섯 살 때요. 다리 보고요.",
          "start": 9.57,
          "end": 11.24
        },
        {
          "id": "l7",
          "role": "flamingo",
          "text": "그럼 유산은 없던 걸로.",
          "start": 11.36,
          "end": 13.4
        },
        {
          "id": "l8",
          "role": "hamster",
          "text": "엄마! 사랑해요!",
          "start": 13.52,
          "end": 14.96
        }
      ]
    },
    {
      "id": "rain",
      "title": "비 오는 날 고백",
      "gap": "고백의 목적이 우산이다 — 비 맞으며 뛰어온 진짜 이유",
      "dur": 14.8,
      "roles": [
        {
          "id": "alien",
          "name": "소심한 외계인",
          "short": "외계인",
          "voice": "jB1Cifc2UQbq1gR3wnb0",
          "portrait": {
            "img": "r2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "rabbit",
          "name": "아이돌 토끼",
          "short": "토끼",
          "voice": "Lb7qkOn5hF8p7qfCDH8q",
          "portrait": {
            "img": "r3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "r1",
          "vid": "r1"
        },
        {
          "line": "l2",
          "img": "r3",
          "vid": "r3",
          "t": 1.85
        },
        {
          "line": "l3",
          "img": "r2",
          "vid": "r2",
          "t": 4.38
        },
        {
          "line": "l4",
          "img": "r3",
          "vid": "r3",
          "t": 6.78
        },
        {
          "line": "l5",
          "img": "r2",
          "vid": "r2",
          "t": 8.15
        },
        {
          "line": "l6",
          "img": "r4",
          "vid": "r4",
          "t": 10.96
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "alien",
          "text": "토끼 씨! 잠깐만요!",
          "start": 0.2,
          "end": 1.78
        },
        {
          "id": "l2",
          "role": "rabbit",
          "text": "우산도 없이 왜 뛰어와요?",
          "start": 1.9,
          "end": 4.31
        },
        {
          "id": "l3",
          "role": "alien",
          "text": "할 말이 있어서요. 좋아합니다!",
          "start": 4.43,
          "end": 6.71
        },
        {
          "id": "l4",
          "role": "rabbit",
          "text": "진심이에요?",
          "start": 6.83,
          "end": 8.08
        },
        {
          "id": "l5",
          "role": "alien",
          "text": "네! 그러니까 우산 같이 써요!",
          "start": 8.2,
          "end": 10.89
        },
        {
          "id": "l6",
          "role": "rabbit",
          "text": "고백이 그거였어요?",
          "start": 11.01,
          "end": 12.73
        },
        {
          "id": "l7",
          "role": "alien",
          "text": "둘 다요! 저 너무 추워요!",
          "start": 12.85,
          "end": 14.57
        }
      ]
    },
    {
      "id": "toast",
      "title": "회식 건배사",
      "gap": "건배사가 퇴근 구호다 — 부장님이 자기도 모르게 따라 외친다",
      "dur": 12.3,
      "roles": [
        {
          "id": "turtle",
          "name": "부장님 거북",
          "short": "부장님",
          "voice": "aurnUodFzOtofecLd3T1",
          "portrait": {
            "img": "t3",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "hamster",
          "name": "신입 햄스터",
          "short": "신입",
          "voice": "m3gJBS8OofDJfycyA2Ip",
          "portrait": {
            "img": "t2",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "t1",
          "vid": "t1"
        },
        {
          "line": "l2",
          "img": "t2",
          "vid": "t2",
          "t": 1.99
        },
        {
          "line": "l3",
          "img": "t3",
          "vid": "t3",
          "t": 4.39
        },
        {
          "line": "l4",
          "img": "t2",
          "vid": "t2",
          "t": 5.3
        },
        {
          "line": "l5",
          "img": "t3",
          "vid": "t3",
          "t": 7.7
        },
        {
          "line": "l6",
          "img": "t2",
          "vid": "t2",
          "t": 9.26
        },
        {
          "line": "l7",
          "img": "t4",
          "vid": "t4",
          "t": 10.4
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "turtle",
          "text": "신입! 건배사 한번 해 봐!",
          "start": 0.2,
          "end": 1.92
        },
        {
          "id": "l2",
          "role": "hamster",
          "text": "넵! 제가 '부장님!' 하면요!",
          "start": 2.04,
          "end": 4.32
        },
        {
          "id": "l3",
          "role": "turtle",
          "text": "하면?",
          "start": 4.44,
          "end": 5.23
        },
        {
          "id": "l4",
          "role": "hamster",
          "text": "다 같이 '퇴근!' 외쳐 주세요!",
          "start": 5.35,
          "end": 7.63
        },
        {
          "id": "l5",
          "role": "turtle",
          "text": "그게 무슨 건배사야?",
          "start": 7.75,
          "end": 9.19
        },
        {
          "id": "l6",
          "role": "hamster",
          "text": "부장님!",
          "start": 9.31,
          "end": 10.33
        },
        {
          "id": "l7",
          "role": "turtle",
          "text": "퇴근! 어? 이게 아닌데.",
          "start": 10.45,
          "end": 12.03
        }
      ]
    },
    {
      "id": "coffee",
      "title": "탕비실 커피 도둑",
      "gap": "범인이 수사를 한다 — 커피 도둑을 찾는 팀장 입에 커피",
      "dur": 14.7,
      "roles": [
        {
          "id": "cat",
          "name": "팀장 고양이",
          "short": "팀장님",
          "voice": "ZJCNdZEjYwkOElxugmW2",
          "portrait": {
            "img": "c2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "penguin",
          "name": "대리 펭귄",
          "short": "펭귄",
          "voice": "jB1Cifc2UQbq1gR3wnb0",
          "portrait": {
            "img": "c3",
            "x": 30,
            "y": 30
          }
        },
        {
          "id": "rabbit",
          "name": "신입 토끼",
          "short": "토끼",
          "voice": "Lb7qkOn5hF8p7qfCDH8q",
          "portrait": {
            "img": "c3",
            "x": 70,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "c1",
          "vid": "c1"
        },
        {
          "line": "l2",
          "img": "c3",
          "vid": "c3",
          "t": 2.03
        },
        {
          "line": "l4",
          "img": "c2",
          "vid": "c2",
          "t": 5.2
        },
        {
          "line": "l5",
          "img": "c3",
          "vid": "c3",
          "t": 7.08
        },
        {
          "line": "l6",
          "img": "c4",
          "vid": "c4",
          "t": 9.61
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "cat",
          "text": "내 아아, 누가 마셨어?",
          "start": 0.2,
          "end": 1.96
        },
        {
          "id": "l2",
          "role": "penguin",
          "text": "전 녹차파예요!",
          "start": 2.08,
          "end": 3.29
        },
        {
          "id": "l3",
          "role": "rabbit",
          "text": "전 커피 못 마셔요!",
          "start": 3.41,
          "end": 5.13
        },
        {
          "id": "l4",
          "role": "cat",
          "text": "범인은 이 안에 있다.",
          "start": 5.25,
          "end": 7.01
        },
        {
          "id": "l5",
          "role": "penguin",
          "text": "팀장님 입에 커피 묻었어요.",
          "start": 7.13,
          "end": 9.54
        },
        {
          "id": "l6",
          "role": "cat",
          "text": "아침에 마신 거야.",
          "start": 9.66,
          "end": 11.05
        },
        {
          "id": "l7",
          "role": "rabbit",
          "text": "아침엔 라떼였잖아요.",
          "start": 11.17,
          "end": 13.07
        },
        {
          "id": "l8",
          "role": "cat",
          "text": "자, 일하자!",
          "start": 13.19,
          "end": 14.44
        }
      ]
    },
    {
      "id": "speaker",
      "title": "말귀 막힌 스피커",
      "gap": "말귀를 못 알아듣는 상대 — 불 꺼 달랬더니 불고기를 시킨다",
      "dur": 20.4,
      "roles": [
        {
          "id": "flamingo",
          "name": "불 끄려는 할머니",
          "short": "할머니",
          "voice": "ksaI0TCD9BstzEzlxj4q",
          "portrait": {
            "img": "s2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "alien",
          "name": "AI 스피커",
          "short": "스피커",
          "voice": "KlstlYt9VVf3zgie2Oht",
          "portrait": {
            "img": "s3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "s1",
          "vid": "s1"
        },
        {
          "t": 2.27,
          "line": "l2",
          "img": "s3",
          "vid": "s3"
        },
        {
          "t": 4.67,
          "line": "l3",
          "img": "s5",
          "vid": "s5"
        },
        {
          "t": 8.63,
          "line": "l4",
          "img": "s3",
          "vid": "s3"
        },
        {
          "t": 10.79,
          "line": "l5",
          "img": "s2",
          "vid": "s2"
        },
        {
          "t": 13.51,
          "line": "l6",
          "img": "s3",
          "vid": "s3"
        },
        {
          "t": 15.71,
          "line": "l7",
          "img": "s2",
          "vid": "s2"
        },
        {
          "t": 17.71,
          "line": "l8",
          "img": "s4",
          "vid": "s4"
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "flamingo",
          "text": "똑똑아, 거실 불 좀 꺼 줘.",
          "start": 0.2,
          "end": 2.2
        },
        {
          "id": "l2",
          "role": "alien",
          "text": "넵! 거실로 불고기 시켰어요.",
          "start": 2.32,
          "end": 4.6
        },
        {
          "id": "l3",
          "role": "flamingo",
          "text": "아녀! 먹는 거 말고, 불!",
          "start": 4.72,
          "end": 8.56
        },
        {
          "id": "l4",
          "role": "alien",
          "text": "불닭도 매운맛 추가할게요!",
          "start": 8.68,
          "end": 10.72
        },
        {
          "id": "l5",
          "role": "flamingo",
          "text": "불! 좀! 꺼! 주라고오오!!",
          "start": 10.84,
          "end": 13.44
        },
        {
          "id": "l6",
          "role": "alien",
          "text": "어머, 고객님 화나셨어요?",
          "start": 13.56,
          "end": 15.64
        },
        {
          "id": "l7",
          "role": "flamingo",
          "text": "…후우. 나 화 안 났어.",
          "start": 15.76,
          "end": 17.64
        },
        {
          "id": "l8",
          "role": "alien",
          "text": "넵! 화장실 불 껐어요!",
          "start": 17.76,
          "end": 20.14
        }
      ]
    },
    {
      "id": "navi",
      "title": "Swim Left (English)",
      "gap": "내비가 호수로 안내한다 — 마지막엔 헤엄치라고 한다",
      "dur": 13.8,
      "roles": [
        {
          "id": "turtle",
          "name": "초보 운전 거북",
          "short": "거북",
          "voice": "pqHfZKP75CvOlQylNhV4",
          "portrait": {
            "img": "v2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "alien",
          "name": "내비게이션",
          "short": "내비",
          "voice": "XrExE9yKIg1WjnnlVkGX",
          "portrait": {
            "img": "v3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "v1",
          "vid": "v1"
        },
        {
          "t": 1.85,
          "line": "l2",
          "img": "v2",
          "vid": "v2"
        },
        {
          "t": 4.34,
          "line": "l3",
          "img": "v3",
          "vid": "v3"
        },
        {
          "t": 6.65,
          "line": "l4",
          "img": "v2",
          "vid": "v2"
        },
        {
          "t": 9.17,
          "line": "l5",
          "img": "v3",
          "vid": "v3"
        },
        {
          "t": 10.22,
          "line": "l6",
          "img": "v2",
          "vid": "v2"
        },
        {
          "t": 11.68,
          "line": "l7",
          "img": "v4",
          "vid": "v4"
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "alien",
          "text": "Take a left right here.",
          "start": 0.2,
          "end": 1.78
        },
        {
          "id": "l2",
          "role": "turtle",
          "text": "Left? Dude, that's a lake.",
          "start": 1.9,
          "end": 4.27
        },
        {
          "id": "l3",
          "role": "alien",
          "text": "Take a left. Now.",
          "start": 4.39,
          "end": 6.58
        },
        {
          "id": "l4",
          "role": "turtle",
          "text": "That is a WHOLE LAKE!",
          "start": 6.7,
          "end": 9.1
        },
        {
          "id": "l5",
          "role": "alien",
          "text": "Recalculating...",
          "start": 9.22,
          "end": 10.15
        },
        {
          "id": "l6",
          "role": "turtle",
          "text": "Ugh, thank you.",
          "start": 10.27,
          "end": 11.61
        },
        {
          "id": "l7",
          "role": "alien",
          "text": "In ten feet, swim left.",
          "start": 11.73,
          "end": 13.51
        }
      ]
    },
    {
      "id": "barber",
      "title": "살짝만 다듬어 주세요",
      "gap": "«끝만 살짝»이 전부 밀기가 됐다 — 잘린 건 머리가 아니라 모자",
      "dur": 15.7,
      "roles": [
        {
          "id": "penguin",
          "name": "손님 펭귄",
          "short": "펭귄",
          "voice": "jB1Cifc2UQbq1gR3wnb0",
          "portrait": {
            "img": "h3",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "cat",
          "name": "미용사 고양이",
          "short": "고양이",
          "voice": "ZJCNdZEjYwkOElxugmW2",
          "portrait": {
            "img": "h2",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "h1",
          "vid": "h1"
        },
        {
          "line": "l2",
          "img": "h2",
          "vid": "h2",
          "t": 2.45
        },
        {
          "line": "l3",
          "img": "h3",
          "vid": "h3",
          "t": 4.29
        },
        {
          "line": "l4",
          "img": "h2",
          "vid": "h2",
          "t": 6.64
        },
        {
          "line": "l5",
          "img": "h3",
          "vid": "h3",
          "t": 9.22
        },
        {
          "line": "l6",
          "img": "h2",
          "vid": "h2",
          "t": 10.73
        },
        {
          "line": "l7",
          "img": "h4",
          "vid": "h4",
          "t": 13.5
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "penguin",
          "text": "끝만 살짝 다듬어 주세요.",
          "start": 0.2,
          "end": 2.38
        },
        {
          "id": "l2",
          "role": "cat",
          "text": "네, 살짝이요!",
          "start": 2.5,
          "end": 4.22
        },
        {
          "id": "l3",
          "role": "penguin",
          "text": "…머리가 왜 이렇게 시원하죠?",
          "start": 4.34,
          "end": 6.57
        },
        {
          "id": "l4",
          "role": "cat",
          "text": "균형 맞추다 보니 조금 더요.",
          "start": 6.69,
          "end": 9.15
        },
        {
          "id": "l5",
          "role": "penguin",
          "text": "조금이 이만큼이에요?!",
          "start": 9.27,
          "end": 10.66
        },
        {
          "id": "l6",
          "role": "cat",
          "text": "손님, 펭귄은 원래 털이 짧아요.",
          "start": 10.78,
          "end": 13.43
        },
        {
          "id": "l7",
          "role": "penguin",
          "text": "그건 제 모자였거든요!",
          "start": 13.55,
          "end": 15.45
        }
      ]
    },
    {
      "id": "game",
      "title": "딱 한 판만",
      "gap": "말리러 온 엄마가 더 빠진다 — 해 뜨기 직전의 «딱 한 판만»",
      "dur": 13.2,
      "roles": [
        {
          "id": "flamingo",
          "name": "잔소리 엄마 플라밍고",
          "short": "플라밍고",
          "voice": "ksaI0TCD9BstzEzlxj4q",
          "portrait": {
            "img": "k2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "hamster",
          "name": "게임하는 아들 햄스터",
          "short": "햄스터",
          "voice": "m3gJBS8OofDJfycyA2Ip",
          "portrait": {
            "img": "k3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "k1",
          "vid": "k1"
        },
        {
          "line": "l2",
          "img": "k3",
          "vid": "k3",
          "t": 1.8
        },
        {
          "line": "l3",
          "img": "k2",
          "vid": "k2",
          "t": 3.13
        },
        {
          "line": "l4",
          "img": "k3",
          "vid": "k3",
          "t": 4.69
        },
        {
          "line": "l5",
          "img": "k2",
          "vid": "k2",
          "t": 6.2
        },
        {
          "line": "l6",
          "img": "k3",
          "vid": "k3",
          "t": 8.04
        },
        {
          "line": "l7",
          "img": "k4",
          "vid": "k4",
          "t": 9.51
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "flamingo",
          "text": "지금 몇 시인 줄 알아?!",
          "start": 0.2,
          "end": 1.73
        },
        {
          "id": "l2",
          "role": "hamster",
          "text": "딱 한 판만요!",
          "start": 1.85,
          "end": 3.06
        },
        {
          "id": "l3",
          "role": "flamingo",
          "text": "그 말 아까도 했어.",
          "start": 3.18,
          "end": 4.62
        },
        {
          "id": "l4",
          "role": "hamster",
          "text": "이번 판은 진짜예요!",
          "start": 4.74,
          "end": 6.13
        },
        {
          "id": "l5",
          "role": "flamingo",
          "text": "지금 새벽이야, 새벽!",
          "start": 6.25,
          "end": 7.97
        },
        {
          "id": "l6",
          "role": "hamster",
          "text": "엄마도 한 판 해 볼래요?",
          "start": 8.09,
          "end": 9.44
        },
        {
          "id": "l7",
          "role": "flamingo",
          "text": "…딱 한 판만이다.",
          "start": 9.56,
          "end": 11.05
        },
        {
          "id": "l8",
          "role": "hamster",
          "text": "엄마, 벌써 해 떴어요.",
          "start": 11.17,
          "end": 12.93
        }
      ]
    },
    {
      "id": "leave",
      "title": "연차 사유",
      "gap": "«나 때는»이 진짜 옛날이다 — 부장님 신입 시절은 거북선",
      "dur": 12.8,
      "roles": [
        {
          "id": "penguin",
          "name": "대리 펭귄",
          "short": "펭귄",
          "voice": "jB1Cifc2UQbq1gR3wnb0",
          "portrait": {
            "img": "y2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "turtle",
          "name": "부장님 거북",
          "short": "거북",
          "voice": "aurnUodFzOtofecLd3T1",
          "portrait": {
            "img": "y3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "y1",
          "vid": "y1"
        },
        {
          "line": "l2",
          "img": "y3",
          "vid": "y3",
          "t": 2.87
        },
        {
          "line": "l3",
          "img": "y2",
          "vid": "y2",
          "t": 3.87
        },
        {
          "line": "l4",
          "img": "y3",
          "vid": "y3",
          "t": 5.85
        },
        {
          "line": "l5",
          "img": "y2",
          "vid": "y2",
          "t": 7.18
        },
        {
          "line": "l6",
          "img": "y4",
          "vid": "y4",
          "t": 9.9
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "penguin",
          "text": "부장님, 금요일에 연차 쓰겠습니다.",
          "start": 0.2,
          "end": 2.8
        },
        {
          "id": "l2",
          "role": "turtle",
          "text": "사유는?",
          "start": 2.92,
          "end": 3.8
        },
        {
          "id": "l3",
          "role": "penguin",
          "text": "연차에도 사유가 필요해요?",
          "start": 3.92,
          "end": 5.78
        },
        {
          "id": "l4",
          "role": "turtle",
          "text": "나 때는 말이야…",
          "start": 5.9,
          "end": 7.11
        },
        {
          "id": "l5",
          "role": "penguin",
          "text": "부장님 때는 거북선 타셨잖아요.",
          "start": 7.23,
          "end": 9.83
        },
        {
          "id": "l6",
          "role": "turtle",
          "text": "그건 맞지. 다녀와.",
          "start": 9.95,
          "end": 11.48
        },
        {
          "id": "l7",
          "role": "penguin",
          "text": "감사합니다!",
          "start": 11.6,
          "end": 12.58
        }
      ]
    },
    {
      "id": "meeting",
      "title": "마이크 켜진 줄 몰랐다",
      "gap": "속마음이 회의에 다 들린다 — 수습하려는 아부까지 다 들린다",
      "dur": 16,
      "roles": [
        {
          "id": "cat",
          "name": "팀장 고양이",
          "short": "고양이",
          "voice": "ZJCNdZEjYwkOElxugmW2",
          "portrait": {
            "img": "y6",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "rabbit",
          "name": "신입 토끼",
          "short": "토끼",
          "voice": "Lb7qkOn5hF8p7qfCDH8q",
          "portrait": {
            "img": "y7",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "y5",
          "vid": "y5"
        },
        {
          "line": "l2",
          "img": "y7",
          "vid": "y7",
          "t": 2.78
        },
        {
          "line": "l3",
          "img": "y6",
          "vid": "y6",
          "t": 5.78
        },
        {
          "line": "l4",
          "img": "y7",
          "vid": "y7",
          "t": 6.97
        },
        {
          "line": "l5",
          "img": "y6",
          "vid": "y6",
          "t": 9.5
        },
        {
          "line": "l6",
          "img": "y7",
          "vid": "y7",
          "t": 10.92
        },
        {
          "line": "l7",
          "img": "y8",
          "vid": "y8",
          "t": 13.36
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "cat",
          "text": "토끼 씨, 마이크 켜져 있어요.",
          "start": 0.2,
          "end": 2.71
        },
        {
          "id": "l2",
          "role": "rabbit",
          "text": "아… 이 회의 언제 끝나…",
          "start": 2.83,
          "end": 5.71
        },
        {
          "id": "l3",
          "role": "cat",
          "text": "다 들려요.",
          "start": 5.83,
          "end": 6.9
        },
        {
          "id": "l4",
          "role": "rabbit",
          "text": "팀장님 오늘 너무 멋지세요!",
          "start": 7.02,
          "end": 9.43
        },
        {
          "id": "l5",
          "role": "cat",
          "text": "그것도 들려요.",
          "start": 9.55,
          "end": 10.85
        },
        {
          "id": "l6",
          "role": "rabbit",
          "text": "그건 들으시라고 한 거예요.",
          "start": 10.97,
          "end": 13.29
        },
        {
          "id": "l7",
          "role": "cat",
          "text": "회의 끝. 토끼 씨만 남아요.",
          "start": 13.41,
          "end": 15.73
        }
      ]
    },
    {
      "id": "amnesia",
      "title": "기억을 잃은 남자",
      "gap": "기억상실이 골라서 온다 — 빌린 돈만 기억이 안 난다",
      "dur": 15.4,
      "roles": [
        {
          "id": "rabbit",
          "name": "여자친구 토끼",
          "short": "토끼",
          "voice": "Lb7qkOn5hF8p7qfCDH8q",
          "portrait": {
            "img": "a2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "alien",
          "name": "환자 외계인",
          "short": "외계인",
          "voice": "jB1Cifc2UQbq1gR3wnb0",
          "portrait": {
            "img": "a3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "a1",
          "vid": "a1"
        },
        {
          "line": "l2",
          "img": "a3",
          "vid": "a3",
          "t": 2.22
        },
        {
          "line": "l3",
          "img": "a2",
          "vid": "a2",
          "t": 3.78
        },
        {
          "line": "l4",
          "img": "a3",
          "vid": "a3",
          "t": 5.76
        },
        {
          "line": "l5",
          "img": "a2",
          "vid": "a2",
          "t": 7.37
        },
        {
          "line": "l6",
          "img": "a3",
          "vid": "a3",
          "t": 9.07
        },
        {
          "line": "l7",
          "img": "a2",
          "vid": "a2",
          "t": 11.33
        },
        {
          "line": "l8",
          "img": "a4",
          "vid": "a4",
          "t": 13.63
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "rabbit",
          "text": "자기야! 나 기억나?",
          "start": 0.2,
          "end": 2.15
        },
        {
          "id": "l2",
          "role": "alien",
          "text": "누구… 세요?",
          "start": 2.27,
          "end": 3.71
        },
        {
          "id": "l3",
          "role": "rabbit",
          "text": "나야, 자기 여자친구!",
          "start": 3.83,
          "end": 5.69
        },
        {
          "id": "l4",
          "role": "alien",
          "text": "아무것도 기억이 안 나요.",
          "start": 5.81,
          "end": 7.3
        },
        {
          "id": "l5",
          "role": "rabbit",
          "text": "나한테 빌린 돈은?",
          "start": 7.42,
          "end": 9
        },
        {
          "id": "l6",
          "role": "alien",
          "text": "그건… 처음 듣는데요?",
          "start": 9.12,
          "end": 11.26
        },
        {
          "id": "l7",
          "role": "rabbit",
          "text": "의사 선생님이 멀쩡하대!",
          "start": 11.38,
          "end": 13.56
        },
        {
          "id": "l8",
          "role": "alien",
          "text": "아, 갑자기 머리가…",
          "start": 13.68,
          "end": 15.12
        }
      ]
    },
    {
      "id": "wedding",
      "title": "이 결혼 반대합니다",
      "gap": "결혼식 난입의 이유가 뷔페다 — 식권 한 장에 바로 찬성",
      "dur": 12.7,
      "roles": [
        {
          "id": "dog",
          "name": "난입한 하객 강아지",
          "short": "강아지",
          "voice": "s07IwTCOrCDCaETjUVjx",
          "portrait": {
            "img": "w2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "flamingo",
          "name": "혼주 플라밍고",
          "short": "플라밍고",
          "voice": "ksaI0TCD9BstzEzlxj4q",
          "portrait": {
            "img": "w3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "w1",
          "vid": "w1"
        },
        {
          "line": "l2",
          "img": "w3",
          "vid": "w3",
          "t": 1.85
        },
        {
          "line": "l3",
          "img": "w2",
          "vid": "w2",
          "t": 3.13
        },
        {
          "line": "l4",
          "img": "w3",
          "vid": "w3",
          "t": 5.25
        },
        {
          "line": "l5",
          "img": "w2",
          "vid": "w2",
          "t": 6.9
        },
        {
          "line": "l6",
          "img": "w3",
          "vid": "w3",
          "t": 9.3
        },
        {
          "line": "l7",
          "img": "w4",
          "vid": "w4",
          "t": 11.05
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "dog",
          "text": "이 결혼, 반대합니다!",
          "start": 0.2,
          "end": 1.78
        },
        {
          "id": "l2",
          "role": "flamingo",
          "text": "당신 누구야?!",
          "start": 1.9,
          "end": 3.06
        },
        {
          "id": "l3",
          "role": "dog",
          "text": "저… 신랑 친구인데요.",
          "start": 3.18,
          "end": 5.18
        },
        {
          "id": "l4",
          "role": "flamingo",
          "text": "그런데 왜 반대해?",
          "start": 5.3,
          "end": 6.83
        },
        {
          "id": "l5",
          "role": "dog",
          "text": "축의금 냈는데 뷔페가 없대서요.",
          "start": 6.95,
          "end": 9.23
        },
        {
          "id": "l6",
          "role": "flamingo",
          "text": "식권 여기 있어. 앉아.",
          "start": 9.35,
          "end": 10.98
        },
        {
          "id": "l7",
          "role": "dog",
          "text": "찬성합니다!",
          "start": 11.1,
          "end": 12.49
        }
      ]
    },
    {
      "id": "homework",
      "title": "개가 숙제를 먹었어요",
      "gap": "핑계가 사실이다 — 숙제를 먹은 개가 바로 본인",
      "dur": 13.4,
      "roles": [
        {
          "id": "turtle",
          "name": "담임 거북",
          "short": "거북",
          "voice": "aurnUodFzOtofecLd3T1",
          "portrait": {
            "img": "n2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "dog",
          "name": "학생 강아지",
          "short": "강아지",
          "voice": "s07IwTCOrCDCaETjUVjx",
          "portrait": {
            "img": "n3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "n1",
          "vid": "n1"
        },
        {
          "line": "l2",
          "img": "n3",
          "vid": "n3",
          "t": 1.99
        },
        {
          "line": "l3",
          "img": "n2",
          "vid": "n2",
          "t": 4.66
        },
        {
          "line": "l4",
          "img": "n3",
          "vid": "n3",
          "t": 5.99
        },
        {
          "line": "l5",
          "img": "n2",
          "vid": "n2",
          "t": 7.41
        },
        {
          "line": "l6",
          "img": "n3",
          "vid": "n3",
          "t": 8.69
        },
        {
          "line": "l7",
          "img": "n4",
          "vid": "n4",
          "t": 11.78
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "turtle",
          "text": "숙제 안 낸 사람? 강아지?",
          "start": 0.2,
          "end": 1.92
        },
        {
          "id": "l2",
          "role": "dog",
          "text": "선생님, 개가 숙제를 먹었어요.",
          "start": 2.04,
          "end": 4.59
        },
        {
          "id": "l3",
          "role": "turtle",
          "text": "너희 집 개가?",
          "start": 4.71,
          "end": 5.92
        },
        {
          "id": "l4",
          "role": "dog",
          "text": "아뇨, 제가요.",
          "start": 6.04,
          "end": 7.34
        },
        {
          "id": "l5",
          "role": "turtle",
          "text": "…왜 먹었니?",
          "start": 7.46,
          "end": 8.62
        },
        {
          "id": "l6",
          "role": "dog",
          "text": "배고파서요. 수학이 제일 맛있었어요.",
          "start": 8.74,
          "end": 11.71
        },
        {
          "id": "l7",
          "role": "turtle",
          "text": "내일은 국어로 가져와.",
          "start": 11.83,
          "end": 13.13
        }
      ]
    },
    {
      "id": "exam",
      "title": "볼 빵빵 커닝",
      "gap": "증거물이 볼주머니에 있다 — 햄스터는 그걸 «저장»이라 한다",
      "dur": 15.1,
      "roles": [
        {
          "id": "cat",
          "name": "시험 감독 고양이",
          "short": "고양이",
          "voice": "ZJCNdZEjYwkOElxugmW2",
          "portrait": {
            "img": "e2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "hamster",
          "name": "수험생 햄스터",
          "short": "햄스터",
          "voice": "m3gJBS8OofDJfycyA2Ip",
          "portrait": {
            "img": "e1",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "e1",
          "vid": "e1"
        },
        {
          "line": "l2",
          "img": "e3",
          "vid": "e3",
          "t": 2.45
        },
        {
          "line": "l3",
          "img": "e2",
          "vid": "e2",
          "t": 3.82
        },
        {
          "line": "l4",
          "img": "e3",
          "vid": "e3",
          "t": 6.4
        },
        {
          "line": "l5",
          "img": "e2",
          "vid": "e2",
          "t": 8.47
        },
        {
          "line": "l6",
          "img": "e3",
          "vid": "e3",
          "t": 9.61
        },
        {
          "line": "l7",
          "img": "e4",
          "vid": "e4",
          "t": 10.19
        },
        {
          "line": "l8",
          "img": "e3",
          "vid": "e3",
          "t": 12.68
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "cat",
          "text": "햄스터, 입에 뭐 물었어?",
          "start": 0.2,
          "end": 2.38
        },
        {
          "id": "l2",
          "role": "hamster",
          "text": "아무것도 없어요.",
          "start": 2.5,
          "end": 3.75
        },
        {
          "id": "l3",
          "role": "cat",
          "text": "볼이 왜 그렇게 빵빵해?",
          "start": 3.87,
          "end": 6.33
        },
        {
          "id": "l4",
          "role": "hamster",
          "text": "햄스터는 원래 볼이 커요.",
          "start": 6.45,
          "end": 8.4
        },
        {
          "id": "l5",
          "role": "cat",
          "text": "아 해 봐.",
          "start": 8.52,
          "end": 9.54
        },
        {
          "id": "l6",
          "role": "hamster",
          "text": "아…",
          "start": 9.66,
          "end": 10.12
        },
        {
          "id": "l7",
          "role": "cat",
          "text": "정답지가 왜 거기서 나와?!",
          "start": 10.24,
          "end": 12.61
        },
        {
          "id": "l8",
          "role": "hamster",
          "text": "공부한 걸 저장해 둔 거예요.",
          "start": 12.73,
          "end": 14.82
        }
      ]
    },
    {
      "id": "transfer",
      "title": "전학생은 외계인",
      "gap": "지구 정복이 급식에 밀린다 — 선생님은 꿈이 크다고 칭찬한다",
      "dur": 18,
      "roles": [
        {
          "id": "flamingo",
          "name": "담임 플라밍고",
          "short": "플라밍고",
          "voice": "ksaI0TCD9BstzEzlxj4q",
          "portrait": {
            "img": "x2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "alien",
          "name": "전학생 외계인",
          "short": "외계인",
          "voice": "jB1Cifc2UQbq1gR3wnb0",
          "portrait": {
            "img": "x3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "x1",
          "vid": "x1"
        },
        {
          "line": "l2",
          "img": "x3",
          "vid": "x3",
          "t": 2.96
        },
        {
          "line": "l3",
          "img": "x2",
          "vid": "x2",
          "t": 4.94
        },
        {
          "line": "l4",
          "img": "x3",
          "vid": "x3",
          "t": 7.8
        },
        {
          "line": "l5",
          "img": "x2",
          "vid": "x2",
          "t": 9.68
        },
        {
          "line": "l6",
          "img": "x3",
          "vid": "x3",
          "t": 12.87
        },
        {
          "line": "l7",
          "img": "x2",
          "vid": "x2",
          "t": 14.34
        },
        {
          "line": "l8",
          "img": "x4",
          "vid": "x4",
          "t": 15.48
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "flamingo",
          "text": "자, 전학생 자기소개 해 볼까?",
          "start": 0.2,
          "end": 2.89
        },
        {
          "id": "l2",
          "role": "alien",
          "text": "나는 안드로메다에서 왔다.",
          "start": 3.01,
          "end": 4.87
        },
        {
          "id": "l3",
          "role": "flamingo",
          "text": "아… 전에 다니던 학교는?",
          "start": 4.99,
          "end": 7.73
        },
        {
          "id": "l4",
          "role": "alien",
          "text": "지구를 정복하러 왔다.",
          "start": 7.85,
          "end": 9.61
        },
        {
          "id": "l5",
          "role": "flamingo",
          "text": "그래, 꿈이 크구나. 자리는 저기.",
          "start": 9.73,
          "end": 12.8
        },
        {
          "id": "l6",
          "role": "alien",
          "text": "급식은 몇 시냐?",
          "start": 12.92,
          "end": 14.27
        },
        {
          "id": "l7",
          "role": "flamingo",
          "text": "점심때.",
          "start": 14.39,
          "end": 15.41
        },
        {
          "id": "l8",
          "role": "alien",
          "text": "정복은 급식 먹고 하겠다.",
          "start": 15.53,
          "end": 17.76
        }
      ]
    },
    {
      "id": "lunch",
      "title": "급식 마지막 한 입",
      "gap": "접시도 씹었니?",
      "dur": 10.7,
      "roles": [
        {
          "id": "turtle",
          "name": "담임 거북",
          "short": "거북",
          "voice": "aurnUodFzOtofecLd3T1",
          "portrait": {
            "img": "u2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "dog",
          "name": "학생 강아지",
          "short": "강아지",
          "voice": "s07IwTCOrCDCaETjUVjx",
          "portrait": {
            "img": "u3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "u1",
          "vid": "u1"
        },
        {
          "line": "l2",
          "img": "u3",
          "vid": "u3",
          "t": 1.85
        },
        {
          "line": "l3",
          "img": "u2",
          "vid": "u2",
          "t": 3.41
        },
        {
          "line": "l4",
          "img": "u3",
          "vid": "u3",
          "t": 4.6
        },
        {
          "line": "l5",
          "img": "u2",
          "vid": "u2",
          "t": 6.35
        },
        {
          "line": "l6",
          "img": "u3",
          "vid": "u3",
          "t": 7.91
        },
        {
          "line": "l7",
          "img": "u4",
          "vid": "u4",
          "t": 8.96
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "turtle",
          "text": "마지막 돈가스 누구 거니?",
          "start": 0.2,
          "end": 1.78
        },
        {
          "id": "l2",
          "role": "dog",
          "text": "선생님 드세요.",
          "start": 1.9,
          "end": 3.34
        },
        {
          "id": "l3",
          "role": "turtle",
          "text": "참 착하구나.",
          "start": 3.46,
          "end": 4.53
        },
        {
          "id": "l4",
          "role": "dog",
          "text": "대신 저도 한 입만요.",
          "start": 4.65,
          "end": 6.28
        },
        {
          "id": "l5",
          "role": "turtle",
          "text": "그래, 한 입 정도야.",
          "start": 6.4,
          "end": 7.84
        },
        {
          "id": "l6",
          "role": "dog",
          "text": "아아아앙!",
          "start": 7.96,
          "end": 8.89
        },
        {
          "id": "l7",
          "role": "turtle",
          "text": "접시도 씹었니?",
          "start": 9.01,
          "end": 10.4
        }
      ]
    },
    {
      "id": "mic",
      "title": "방송실 마이크가 켜졌다",
      "gap": "교장쌤이 앵콜이래요.",
      "dur": 16.1,
      "roles": [
        {
          "id": "cat",
          "name": "시험 감독 고양이",
          "short": "고양이",
          "voice": "ZJCNdZEjYwkOElxugmW2",
          "portrait": {
            "img": "o2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "hamster",
          "name": "수험생 햄스터",
          "short": "햄스터",
          "voice": "m3gJBS8OofDJfycyA2Ip",
          "portrait": {
            "img": "o3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "o1",
          "vid": "o1"
        },
        {
          "line": "l2",
          "img": "o3",
          "vid": "o3",
          "t": 1.66
        },
        {
          "line": "l3",
          "img": "o2",
          "vid": "o2",
          "t": 2.99
        },
        {
          "line": "l4",
          "img": "o3",
          "vid": "o3",
          "t": 5.52
        },
        {
          "line": "l5",
          "img": "o2",
          "vid": "o2",
          "t": 6.66
        },
        {
          "line": "l6",
          "img": "o3",
          "vid": "o3",
          "t": 10.5
        },
        {
          "line": "l7",
          "img": "o2",
          "vid": "o2",
          "t": 11.97
        },
        {
          "line": "l8",
          "img": "o4",
          "vid": "o4",
          "t": 14.23
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "cat",
          "text": "방송 끝났지?",
          "start": 0.2,
          "end": 1.59
        },
        {
          "id": "l2",
          "role": "hamster",
          "text": "네, 선생님.",
          "start": 1.71,
          "end": 2.92
        },
        {
          "id": "l3",
          "role": "cat",
          "text": "교장쌤 성대모사 해 볼까?",
          "start": 3.04,
          "end": 5.45
        },
        {
          "id": "l4",
          "role": "hamster",
          "text": "잠깐만요!",
          "start": 5.57,
          "end": 6.59
        },
        {
          "id": "l5",
          "role": "cat",
          "text": "에헴, 친애하는 학생 여러분.",
          "start": 6.71,
          "end": 10.43
        },
        {
          "id": "l6",
          "role": "hamster",
          "text": "마이크 켜졌는데요.",
          "start": 10.55,
          "end": 11.9
        },
        {
          "id": "l7",
          "role": "cat",
          "text": "이상 교장 선생님이셨습니다.",
          "start": 12.02,
          "end": 14.16
        },
        {
          "id": "l8",
          "role": "hamster",
          "text": "교장쌤이 앵콜이래요.",
          "start": 14.28,
          "end": 15.81
        }
      ]
    },
    {
      "id": "parcel",
      "title": "택배가 바뀌었다",
      "gap": "멍멍! 아, 맞네요.",
      "dur": 12,
      "roles": [
        {
          "id": "turtle",
          "name": "주민 거북",
          "short": "거북",
          "voice": "aurnUodFzOtofecLd3T1",
          "portrait": {
            "img": "p2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "dog",
          "name": "이웃 강아지",
          "short": "강아지",
          "voice": "s07IwTCOrCDCaETjUVjx",
          "portrait": {
            "img": "p3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "p1",
          "vid": "p1"
        },
        {
          "line": "l2",
          "img": "p3",
          "vid": "p3",
          "t": 1.8
        },
        {
          "line": "l3",
          "img": "p2",
          "vid": "p2",
          "t": 3.41
        },
        {
          "line": "l4",
          "img": "p3",
          "vid": "p3",
          "t": 4.83
        },
        {
          "line": "l5",
          "img": "p2",
          "vid": "p2",
          "t": 7.18
        },
        {
          "line": "l6",
          "img": "p3",
          "vid": "p3",
          "t": 8.46
        },
        {
          "line": "l7",
          "img": "p4",
          "vid": "p4",
          "t": 10.25
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "turtle",
          "text": "여보세요? 옆집인데요.",
          "start": 0.2,
          "end": 1.73
        },
        {
          "id": "l2",
          "role": "dog",
          "text": "제 택배 거기 갔죠?",
          "start": 1.85,
          "end": 3.34
        },
        {
          "id": "l3",
          "role": "turtle",
          "text": "네, 상자가 짖는데요?",
          "start": 3.46,
          "end": 4.76
        },
        {
          "id": "l4",
          "role": "dog",
          "text": "제가 주문한 건 초인종인데요.",
          "start": 4.88,
          "end": 7.11
        },
        {
          "id": "l5",
          "role": "turtle",
          "text": "눌러 봐도 돼요?",
          "start": 7.23,
          "end": 8.39
        },
        {
          "id": "l6",
          "role": "dog",
          "text": "네, 눌러 보세요.",
          "start": 8.51,
          "end": 10.18
        },
        {
          "id": "l7",
          "role": "turtle",
          "text": "멍멍! 아, 맞네요.",
          "start": 10.3,
          "end": 11.79
        }
      ]
    },
    {
      "id": "lift",
      "title": "엘리베이터 독창회",
      "gap": "후렴은 듣고 내려야죠.",
      "dur": 12,
      "roles": [
        {
          "id": "alien",
          "name": "주민 외계인",
          "short": "외계인",
          "voice": "jB1Cifc2UQbq1gR3wnb0",
          "portrait": {
            "img": "f2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "rabbit",
          "name": "이웃 토끼",
          "short": "토끼",
          "voice": "Lb7qkOn5hF8p7qfCDH8q",
          "portrait": {
            "img": "f3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "f1",
          "vid": "f1"
        },
        {
          "line": "l2",
          "img": "f3",
          "vid": "f3",
          "t": 1.66
        },
        {
          "line": "l3",
          "img": "f2",
          "vid": "f2",
          "t": 2.99
        },
        {
          "line": "l4",
          "img": "f3",
          "vid": "f3",
          "t": 4.41
        },
        {
          "line": "l5",
          "img": "f2",
          "vid": "f2",
          "t": 6.39
        },
        {
          "line": "l6",
          "img": "f3",
          "vid": "f3",
          "t": 7.72
        },
        {
          "line": "l7",
          "img": "f2",
          "vid": "f2",
          "t": 8.72
        },
        {
          "line": "l8",
          "img": "f4",
          "vid": "f4",
          "t": 9.49
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "alien",
          "text": "혹시 몇 층 가세요?",
          "start": 0.2,
          "end": 1.59
        },
        {
          "id": "l2",
          "role": "rabbit",
          "text": "끝까지요.",
          "start": 1.71,
          "end": 2.92
        },
        {
          "id": "l3",
          "role": "alien",
          "text": "저 노래 들으셨죠?",
          "start": 3.04,
          "end": 4.34
        },
        {
          "id": "l4",
          "role": "rabbit",
          "text": "네, 일 층부터요.",
          "start": 4.46,
          "end": 6.32
        },
        {
          "id": "l5",
          "role": "alien",
          "text": "잊어 주세요.",
          "start": 6.44,
          "end": 7.65
        },
        {
          "id": "l6",
          "role": "rabbit",
          "text": "안 돼요!",
          "start": 7.77,
          "end": 8.65
        },
        {
          "id": "l7",
          "role": "alien",
          "text": "왜요?",
          "start": 8.77,
          "end": 9.42
        },
        {
          "id": "l8",
          "role": "rabbit",
          "text": "후렴은 듣고 내려야죠.",
          "start": 9.54,
          "end": 11.72
        }
      ]
    },
    {
      "id": "noise",
      "title": "층간소음의 범인",
      "gap": "두 그릇 시킬까요?",
      "dur": 12.4,
      "roles": [
        {
          "id": "dog",
          "name": "주민 강아지",
          "short": "강아지",
          "voice": "s07IwTCOrCDCaETjUVjx",
          "portrait": {
            "img": "z2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "penguin",
          "name": "이웃 펭귄",
          "short": "펭귄",
          "voice": "jB1Cifc2UQbq1gR3wnb0",
          "portrait": {
            "img": "z3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "z1",
          "vid": "z1"
        },
        {
          "line": "l2",
          "img": "z3",
          "vid": "z3",
          "t": 2.82
        },
        {
          "line": "l3",
          "img": "z2",
          "vid": "z2",
          "t": 4.47
        },
        {
          "line": "l4",
          "img": "z3",
          "vid": "z3",
          "t": 6.49
        },
        {
          "line": "l5",
          "img": "z2",
          "vid": "z2",
          "t": 7.91
        },
        {
          "line": "l6",
          "img": "z3",
          "vid": "z3",
          "t": 9.42
        },
        {
          "line": "l7",
          "img": "z4",
          "vid": "z4",
          "t": 10.75
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "dog",
          "text": "윗집이죠? 쿵쿵 소리가 나요.",
          "start": 0.2,
          "end": 2.75
        },
        {
          "id": "l2",
          "role": "penguin",
          "text": "저는 누워 있는데요?",
          "start": 2.87,
          "end": 4.4
        },
        {
          "id": "l3",
          "role": "dog",
          "text": "지금도요! 쿵! 쿵!",
          "start": 4.52,
          "end": 6.42
        },
        {
          "id": "l4",
          "role": "penguin",
          "text": "혹시 밥 드셨어요?",
          "start": 6.54,
          "end": 7.84
        },
        {
          "id": "l5",
          "role": "dog",
          "text": "아니요. 왜요?",
          "start": 7.96,
          "end": 9.35
        },
        {
          "id": "l6",
          "role": "penguin",
          "text": "배에서 나는데요?",
          "start": 9.47,
          "end": 10.68
        },
        {
          "id": "l7",
          "role": "dog",
          "text": "두 그릇 시킬까요?",
          "start": 10.8,
          "end": 12.15
        }
      ]
    },
    {
      "id": "parking",
      "title": "주차 좀 부탁해요",
      "gap": "아드님이 딱지 끊고 있어요.",
      "dur": 11.9,
      "roles": [
        {
          "id": "penguin",
          "name": "주민 펭귄",
          "short": "펭귄",
          "voice": "jB1Cifc2UQbq1gR3wnb0",
          "portrait": {
            "img": "j2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "turtle",
          "name": "이웃 거북",
          "short": "거북",
          "voice": "aurnUodFzOtofecLd3T1",
          "portrait": {
            "img": "j3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "j1",
          "vid": "j1"
        },
        {
          "line": "l2",
          "img": "j3",
          "vid": "j3",
          "t": 1.85
        },
        {
          "line": "l3",
          "img": "j2",
          "vid": "j2",
          "t": 3.27
        },
        {
          "line": "l4",
          "img": "j3",
          "vid": "j3",
          "t": 4.74
        },
        {
          "line": "l5",
          "img": "j2",
          "vid": "j2",
          "t": 6.49
        },
        {
          "line": "l6",
          "img": "j3",
          "vid": "j3",
          "t": 8.19
        },
        {
          "line": "l7",
          "img": "j4",
          "vid": "j4",
          "t": 9.47
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "penguin",
          "text": "차 좀 빼 주세요.",
          "start": 0.2,
          "end": 1.78
        },
        {
          "id": "l2",
          "role": "turtle",
          "text": "어디를 막았죠?",
          "start": 1.9,
          "end": 3.2
        },
        {
          "id": "l3",
          "role": "penguin",
          "text": "저희 집 현관이요.",
          "start": 3.32,
          "end": 4.67
        },
        {
          "id": "l4",
          "role": "turtle",
          "text": "제 차는 손바닥만 한데요?",
          "start": 4.79,
          "end": 6.42
        },
        {
          "id": "l5",
          "role": "penguin",
          "text": "밟으면 아프잖아요.",
          "start": 6.54,
          "end": 8.12
        },
        {
          "id": "l6",
          "role": "turtle",
          "text": "아, 장난감 차요?",
          "start": 8.24,
          "end": 9.4
        },
        {
          "id": "l7",
          "role": "penguin",
          "text": "아드님이 딱지 끊고 있어요.",
          "start": 9.52,
          "end": 11.7
        }
      ]
    },
    {
      "id": "council",
      "title": "반상회 긴급 안건",
      "gap": "백 장이요.",
      "dur": 14.3,
      "roles": [
        {
          "id": "cat",
          "name": "주민 고양이",
          "short": "고양이",
          "voice": "ZJCNdZEjYwkOElxugmW2",
          "portrait": {
            "img": "q2",
            "x": 50,
            "y": 30
          }
        },
        {
          "id": "rabbit",
          "name": "이웃 토끼",
          "short": "토끼",
          "voice": "Lb7qkOn5hF8p7qfCDH8q",
          "portrait": {
            "img": "q3",
            "x": 50,
            "y": 30
          }
        }
      ],
      "cuts": [
        {
          "t": 0,
          "img": "q1",
          "vid": "q1"
        },
        {
          "line": "l2",
          "img": "q3",
          "vid": "q3",
          "t": 3.38
        },
        {
          "line": "l3",
          "img": "q2",
          "vid": "q2",
          "t": 4.85
        },
        {
          "line": "l4",
          "img": "q3",
          "vid": "q3",
          "t": 5.99
        },
        {
          "line": "l5",
          "img": "q2",
          "vid": "q2",
          "t": 7.32
        },
        {
          "line": "l6",
          "img": "q3",
          "vid": "q3",
          "t": 8.46
        },
        {
          "line": "l7",
          "img": "q2",
          "vid": "q2",
          "t": 11.6
        },
        {
          "line": "l8",
          "img": "q4",
          "vid": "q4",
          "t": 12.74
        }
      ],
      "lines": [
        {
          "id": "l1",
          "role": "cat",
          "text": "오늘 안건은 반상회가 너무 길다는 겁니다.",
          "start": 0.2,
          "end": 3.31
        },
        {
          "id": "l2",
          "role": "rabbit",
          "text": "찬성합니다.",
          "start": 3.43,
          "end": 4.78
        },
        {
          "id": "l3",
          "role": "cat",
          "text": "끝낼까요?",
          "start": 4.9,
          "end": 5.92
        },
        {
          "id": "l4",
          "role": "rabbit",
          "text": "잠시만요.",
          "start": 6.04,
          "end": 7.25
        },
        {
          "id": "l5",
          "role": "cat",
          "text": "또 뭔가요?",
          "start": 7.37,
          "end": 8.39
        },
        {
          "id": "l6",
          "role": "rabbit",
          "text": "왜 긴지 발표를 준비했어요.",
          "start": 8.51,
          "end": 11.53
        },
        {
          "id": "l7",
          "role": "cat",
          "text": "몇 장이죠?",
          "start": 11.65,
          "end": 12.67
        },
        {
          "id": "l8",
          "role": "rabbit",
          "text": "백 장이요.",
          "start": 12.79,
          "end": 14.04
        }
      ]
    }
  ]
};
