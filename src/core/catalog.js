// 앱에 처음부터 들어 있는 미션, 선물, 꾸미기 목록
export const MISSIONS = [
  { title: '이불 정리하기', icon: 'bed', stars: 1, repeat: 'daily' },
  { title: '식탁 닦기', icon: 'table', stars: 2, repeat: 'daily' },
  { title: '신발 가지런히 놓기', icon: 'shoes', stars: 1, repeat: 'daily' },
  { title: '빨래 개기', icon: 'laundry', stars: 2, repeat: 'daily' },
  { title: '분리수거 돕기', icon: 'recycle', stars: 3, repeat: 'daily' },
  { title: '할머니께 전화하기', icon: 'phone', stars: 3, repeat: 'once' },
];

export const MISSION_IDEAS = [
  { title: '수저 놓기', icon: 'spoon', stars: 1 },
  { title: '책가방 챙기기', icon: 'bag', stars: 1 },
  { title: '화분에 물 주기', icon: 'plant', stars: 1 },
  { title: '장난감 정리하기', icon: 'toy', stars: 2 },
  { title: '설거지 돕기', icon: 'dish', stars: 3 },
  { title: '방 청소하기', icon: 'broom', stars: 3 },
  { title: '장보기 같이 가기', icon: 'basket', stars: 3 },
  { title: '어깨 주물러 드리기', icon: 'heart', stars: 2 },
];

export const REWARDS = [
  { title: '아이스크림', icon: 'icecream', cost: 10 },
  { title: '게임 30분', icon: 'game', cost: 15 },
  { title: '저녁 메뉴 고르기', icon: 'meal', cost: 20 },
  { title: '가족 영화 보는 밤', icon: 'movie', cost: 30 },
  { title: '주말 나들이', icon: 'trip', cost: 50 },
];

export const REWARD_IDEAS = [
  { title: '새 책 한 권', icon: 'book', cost: 30 },
  { title: '작은 장난감', icon: 'gift', cost: 40 },
  { title: '늦게 자기 30분', icon: 'moon', cost: 20 },
];

export const MISSION_ICONS = ['bed', 'table', 'shoes', 'laundry', 'recycle', 'phone', 'spoon', 'bag', 'plant', 'toy', 'dish', 'broom', 'basket', 'heart'];
export const REWARD_ICONS = ['icecream', 'game', 'meal', 'movie', 'trip', 'book', 'gift', 'moon'];

export const BUDDIES = [
  { kind: 'rabbit', label: '토끼', names: ['몽실이', '당근이', '솜솜이'] },
  { kind: 'cat', label: '고양이', names: ['콩콩이', '치즈', '나비'] },
  { kind: 'dino', label: '공룡', names: ['쿵쿵이', '초록이', '티노'] },
  { kind: 'penguin', label: '펭귄', names: ['뒤뚱이', '퐁퐁이', '얼음이'] },
];

export const ITEMS = [
  { id: 'ribbon', slot: 'hat', label: '빨간 리본', cost: 5 },
  { id: 'flower', slot: 'hat', label: '꽃 화관', cost: 7 },
  { id: 'party', slot: 'hat', label: '고깔모자', cost: 8 },
  { id: 'beanie', slot: 'hat', label: '방울 털모자', cost: 9 },
  { id: 'straw', slot: 'hat', label: '밀짚모자', cost: 10 },
  { id: 'chef', slot: 'hat', label: '요리사 모자', cost: 12 },
  { id: 'cap', slot: 'hat', label: '야구모자', cost: 14 },
  { id: 'wizard', slot: 'hat', label: '마법사 모자', cost: 18 },
  { id: 'crown', slot: 'hat', label: '왕관', cost: 25 },
  { id: 'scarf', slot: 'wear', label: '목도리', cost: 5 },
  { id: 'medal', slot: 'wear', label: '금메달', cost: 7, put: '걸기' },
  { id: 'bowtie', slot: 'wear', label: '나비넥타이', cost: 8 },
  { id: 'apron', slot: 'wear', label: '앞치마', cost: 10 },
  { id: 'tube', slot: 'wear', label: '수영 튜브', cost: 12, put: '끼기' },
  { id: 'overalls', slot: 'wear', label: '멜빵바지', cost: 15 },
  { id: 'soccer', slot: 'wear', label: '축구 유니폼', cost: 18 },
  { id: 'baseball', slot: 'wear', label: '야구 유니폼', cost: 18 },
  { id: 'cape', slot: 'wear', label: '영웅 망토', cost: 20 },
  { id: 'wings', slot: 'wear', label: '천사 날개', cost: 25, put: '달기' },
  { id: 'glasses', slot: 'face', label: '동그란 안경', cost: 6 },
  { id: 'mustache', slot: 'face', label: '콧수염', cost: 8, put: '붙이기' },
  { id: 'hearts', slot: 'face', label: '하트 안경', cost: 12 },
  { id: 'shades', slot: 'face', label: '별 선글라스', cost: 16 },
];
