"""Soạn kho câu hỏi ôn Part 4 (About You) -> ghi vào data.json (khoá "p4bank").
   python3 p4bank.py     (chạy lại bao nhiêu lần cũng được, chỉ ghi đè khoá p4bank)
Mỗi câu: q = câu hỏi, a = đáp án mẫu (em có thể nói khác), vi = nghĩa câu hỏi.
5 nhóm x 25 câu = 125 câu, ghép thành 50 bộ, mỗi bộ 5 câu (mỗi nhóm 1 câu)."""
import json, os
W = os.path.dirname(os.path.abspath(__file__)) + '/'

# A. Về em
A = [
 ("What's your name?", "My name's Lan.", "Tên em là gì?"),
 ("How old are you?", "I'm eight years old.", "Em bao nhiêu tuổi?"),
 ("When's your birthday?", "My birthday is in May.", "Sinh nhật của em là khi nào?"),
 ("Where do you live?", "I live in Ha Noi.", "Em sống ở đâu?"),
 ("Where are you from?", "I'm from Viet Nam.", "Em đến từ đâu?"),
 ("Are you a boy or a girl?", "I'm a girl.", "Em là con trai hay con gái?"),
 ("What's your family name?", "My family name is Nguyen.", "Họ của em là gì?"),
 ("What class are you in?", "I'm in class 3A.", "Em học lớp nào?"),
 ("How are you today?", "I'm fine, thank you.", "Hôm nay em thế nào?"),
 ("What colour is your hair?", "My hair is black.", "Tóc em màu gì?"),
 ("What colour are your eyes?", "My eyes are brown.", "Mắt em màu gì?"),
 ("Are you tall or short?", "I'm tall.", "Em cao hay thấp?"),
 ("What are you wearing today?", "I'm wearing a blue T-shirt.", "Hôm nay em mặc gì?"),
 ("Are you happy today?", "Yes, I am.", "Hôm nay em có vui không?"),
 ("Are you hungry?", "No, I'm not.", "Em có đói không?"),
 ("Do you speak English?", "Yes, I do. A little.", "Em có nói tiếng Anh không?"),
 ("What's the weather like today?", "It's sunny.", "Hôm nay thời tiết thế nào?"),
 ("What day is it today?", "It's Monday.", "Hôm nay là thứ mấy?"),
 ("What time do you get up?", "I get up at six o'clock.", "Em thức dậy lúc mấy giờ?"),
 ("How do you come to school?", "I come to school by bike.", "Em đến trường bằng gì?"),
 ("Where are you now?", "I'm at school.", "Bây giờ em đang ở đâu?"),
 ("What are you doing now?", "I'm talking to my teacher.", "Bây giờ em đang làm gì?"),
 ("Do you like your name?", "Yes, I do.", "Em có thích tên của em không?"),
 ("Can you tell me about yourself?", "I'm Lan. I'm eight and I live in Ha Noi.", "Em hãy giới thiệu về bản thân nhé."),
 ("Have you got an English name?", "Yes, I have. It's Lucy.", "Em có tên tiếng Anh không?"),
]

# B. Gia đình và bạn bè
B = [
 ("How many people are in your family?", "There are four people in my family.", "Gia đình em có mấy người?"),
 ("Who's in your family?", "My mum, my dad, my brother and me.", "Trong gia đình em có những ai?"),
 ("What's your mum's name?", "Her name's Hoa.", "Mẹ em tên là gì?"),
 ("What's your dad's name?", "His name's Nam.", "Bố em tên là gì?"),
 ("Have you got a brother?", "Yes, I have. I've got one brother.", "Em có anh (em) trai không?"),
 ("Have you got a sister?", "No, I haven't.", "Em có chị (em) gái không?"),
 ("How old is your brother?", "He's five years old.", "Anh (em) trai của em bao nhiêu tuổi?"),
 ("How old is your sister?", "She's twelve years old.", "Chị (em) gái của em bao nhiêu tuổi?"),
 ("How old is your mum?", "She's thirty-five.", "Mẹ em bao nhiêu tuổi?"),
 ("What does your mum do?", "She's a teacher.", "Mẹ em làm nghề gì?"),
 ("What does your dad do?", "He's a driver.", "Bố em làm nghề gì?"),
 ("Who's your best friend?", "My best friend is Minh.", "Bạn thân nhất của em là ai?"),
 ("How old is your friend?", "He's nine years old.", "Bạn của em bao nhiêu tuổi?"),
 ("What's your friend's name?", "Her name's Linh.", "Bạn của em tên là gì?"),
 ("Where does your friend live?", "She lives near my house.", "Bạn của em sống ở đâu?"),
 ("Is your friend a boy or a girl?", "My friend is a boy.", "Bạn của em là con trai hay con gái?"),
 ("What does your friend like?", "He likes football.", "Bạn của em thích gì?"),
 ("What do you do with your friend?", "We play games together.", "Em làm gì cùng bạn?"),
 ("Have you got a grandma?", "Yes, I have.", "Em có bà không?"),
 ("Where does your grandma live?", "She lives in Hue.", "Bà của em sống ở đâu?"),
 ("Do you love your family?", "Yes, I do. I love my family.", "Em có yêu gia đình không?"),
 ("Has your friend got a bike?", "Yes, he has.", "Bạn của em có xe đạp không?"),
 ("What's your friend's favourite colour?", "Her favourite colour is blue.", "Màu yêu thích của bạn em là gì?"),
 ("Has your friend got a pet?", "Yes, he has. He's got a dog.", "Bạn của em có thú cưng không?"),
 ("Is your mum tall?", "No, she isn't. She's short.", "Mẹ em có cao không?"),
]

# C. Em thích gì
C = [
 ("What's your favourite colour?", "My favourite colour is pink.", "Màu em thích nhất là gì?"),
 ("What's your favourite animal?", "My favourite animal is the cat.", "Con vật em thích nhất là gì?"),
 ("What's your favourite food?", "My favourite food is chicken.", "Món ăn em thích nhất là gì?"),
 ("What's your favourite fruit?", "My favourite fruit is banana.", "Trái cây em thích nhất là gì?"),
 ("What's your favourite drink?", "I like orange juice.", "Đồ uống em thích nhất là gì?"),
 ("What's your favourite toy?", "My favourite toy is my teddy bear.", "Đồ chơi em thích nhất là gì?"),
 ("What's your favourite sport?", "My favourite sport is swimming.", "Môn thể thao em thích nhất là gì?"),
 ("What's your favourite day?", "My favourite day is Sunday.", "Ngày em thích nhất là ngày nào?"),
 ("What's your favourite number?", "My favourite number is seven.", "Con số em thích nhất là số mấy?"),
 ("What's your favourite subject?", "My favourite subject is English.", "Môn học em thích nhất là gì?"),
 ("What's your favourite game?", "My favourite game is hide-and-seek.", "Trò chơi em thích nhất là gì?"),
 ("What's your favourite cartoon?", "I like Doraemon.", "Phim hoạt hình em thích nhất là gì?"),
 ("What do you like for breakfast?", "I like noodles.", "Em thích ăn gì vào bữa sáng?"),
 ("Do you like ice cream?", "Yes, I do. It's yummy.", "Em có thích kem không?"),
 ("Do you like bananas?", "No, I don't.", "Em có thích chuối không?"),
 ("Do you like cats?", "Yes, I do.", "Em có thích mèo không?"),
 ("Do you like dogs?", "Yes, I do. Dogs are cute.", "Em có thích chó không?"),
 ("Do you like swimming?", "Yes, I do.", "Em có thích bơi không?"),
 ("Do you like pizza?", "Yes, I do.", "Em có thích pizza không?"),
 ("Do you like football?", "No, I don't. I like basketball.", "Em có thích bóng đá không?"),
 ("Do you like rain?", "No, I don't.", "Em có thích trời mưa không?"),
 ("Do you like reading books?", "Yes, I do.", "Em có thích đọc sách không?"),
 ("Do you like dancing?", "Yes, I do.", "Em có thích nhảy múa không?"),
 ("Do you like singing?", "Yes, I do.", "Em có thích hát không?"),
 ("What do you like doing at the weekend?", "I like playing with my friends.", "Em thích làm gì vào cuối tuần?"),
]

# D. Trường lớp và nhà em
D = [
 ("Who's your teacher?", "My teacher is Miss Lan.", "Cô giáo của em là ai?"),
 ("What's the name of your school?", "My school is Sunflower School.", "Trường của em tên là gì?"),
 ("Do you like your school?", "Yes, I do.", "Em có thích trường của em không?"),
 ("What's in your school bag?", "There are two books and a pencil case.", "Trong cặp của em có gì?"),
 ("How many books have you got?", "I've got six books.", "Em có bao nhiêu quyển sách?"),
 ("What's in your classroom?", "There are tables, chairs and a board.", "Trong lớp học của em có gì?"),
 ("How many students are in your class?", "There are thirty students.", "Lớp em có bao nhiêu học sinh?"),
 ("What do you do at school?", "I learn English and play with my friends.", "Em làm gì ở trường?"),
 ("Do you like English lessons?", "Yes, I do.", "Em có thích giờ học tiếng Anh không?"),
 ("What's on your desk?", "There's a pencil and a ruler.", "Trên bàn của em có gì?"),
 ("What colour is your school bag?", "It's red.", "Cặp của em màu gì?"),
 ("What's in your pencil case?", "I've got a pen, a rubber and a ruler.", "Trong hộp bút của em có gì?"),
 ("Where's your school bag?", "It's on the chair.", "Cặp của em ở đâu?"),
 ("Is your classroom big?", "Yes, it is.", "Lớp học của em có to không?"),
 ("Is your house big or small?", "It's small.", "Nhà em to hay nhỏ?"),
 ("How many rooms are there in your house?", "There are five rooms.", "Nhà em có mấy phòng?"),
 ("What's in your bedroom?", "There's a bed and a desk.", "Trong phòng ngủ của em có gì?"),
 ("Where do you do your homework?", "I do my homework in my bedroom.", "Em làm bài tập ở đâu?"),
 ("What's in your kitchen?", "There's a fridge and a table.", "Trong bếp nhà em có gì?"),
 ("Have you got a garden?", "Yes, I have.", "Nhà em có vườn không?"),
 ("Have you got a TV in your bedroom?", "No, I haven't.", "Phòng ngủ của em có ti vi không?"),
 ("Where do you sleep?", "I sleep in my bedroom.", "Em ngủ ở đâu?"),
 ("Who's at home now?", "My mum and my brother.", "Bây giờ ai ở nhà?"),
 ("What do you do at home?", "I watch TV and read books.", "Em làm gì ở nhà?"),
 ("Is your bedroom tidy?", "Yes, it is.", "Phòng ngủ của em có gọn gàng không?"),
]

# E. Em làm được gì, thói quen, thú cưng
E = [
 ("Can you swim?", "Yes, I can.", "Em có biết bơi không?"),
 ("Can you ride a bike?", "Yes, I can.", "Em có biết đi xe đạp không?"),
 ("Can you sing?", "Yes, I can. I can sing 'Happy Birthday'.", "Em có biết hát không?"),
 ("Can you dance?", "No, I can't.", "Em có biết nhảy không?"),
 ("Can you jump?", "Yes, I can.", "Em có biết nhảy cao không?"),
 ("Can you draw a cat?", "Yes, I can.", "Em có biết vẽ con mèo không?"),
 ("Can you cook?", "No, I can't.", "Em có biết nấu ăn không?"),
 ("Can you play football?", "Yes, I can.", "Em có biết đá bóng không?"),
 ("Can you count to twenty?", "Yes, I can. One, two, three...", "Em có đếm đến hai mươi được không?"),
 ("Can you spell your name?", "Yes, I can. L-A-N.", "Em có đánh vần được tên em không?"),
 ("Can you fly a kite?", "No, I can't.", "Em có biết thả diều không?"),
 ("Have you got a pet?", "Yes, I have. I've got a dog.", "Em có thú cưng không?"),
 ("What colour is your pet?", "It's brown.", "Thú cưng của em màu gì?"),
 ("What's your pet's name?", "His name is Lucky.", "Thú cưng của em tên là gì?"),
 ("Have you got a bike?", "Yes, I have.", "Em có xe đạp không?"),
 ("Have you got a computer?", "No, I haven't.", "Em có máy tính không?"),
 ("What time do you have breakfast?", "I have breakfast at half past six.", "Em ăn sáng lúc mấy giờ?"),
 ("What time do you go to school?", "I go to school at seven o'clock.", "Em đi học lúc mấy giờ?"),
 ("What time do you go to bed?", "I go to bed at nine o'clock.", "Em đi ngủ lúc mấy giờ?"),
 ("What do you have for breakfast?", "I have bread and milk.", "Em ăn gì vào bữa sáng?"),
 ("What do you have for lunch?", "I have rice and fish.", "Em ăn gì vào bữa trưa?"),
 ("What do you do after school?", "I do my homework.", "Em làm gì sau giờ học?"),
 ("What do you do on Sundays?", "I go to the park.", "Em làm gì vào Chủ nhật?"),
 ("What do you do in the evening?", "I watch TV with my family.", "Em làm gì vào buổi tối?"),
 ("What do you wear when it's cold?", "I wear a coat.", "Em mặc gì khi trời lạnh?"),
]

CATS = [A, B, C, D, E]
for c in CATS: assert len(c) == 25, len(c)

# Nửa đầu (bộ 1-25): mỗi nhóm đi một bước nhảy khác nhau; nửa sau (bộ 26-50): bước nhảy + độ lệch khác
# => mỗi câu xuất hiện đúng 2 lần trong 50 bộ, không có 2 bộ giống hệt nhau.
S1, O1 = [1, 2, 3, 4, 6], [0, 0, 0, 0, 0]
S2, O2 = [7, 8, 9, 11, 12], [13, 5, 9, 17, 3]
sets = []
for k in range(50):
    if k < 25: idx = [(k * S1[c] + O1[c]) % 25 for c in range(5)]
    else:      idx = [((k - 25) * S2[c] + O2[c]) % 25 for c in range(5)]
    qs = [dict(zip(('q', 'a', 'vi'), CATS[c][idx[c]])) for c in range(5)]
    sets.append({'no': k + 1, 'qs': qs})

# kiểm tra
keys = [tuple(q['q'] for q in s['qs']) for s in sets]
assert len(set(keys)) == 50, 'có bộ trùng nhau'
from collections import Counter
cnt = Counter(q['q'] for s in sets for q in s['qs'])
print('số câu khác nhau:', len(cnt), '| mỗi câu dùng tối đa', max(cnt.values()), 'lần, tối thiểu', min(cnt.values()))

p = W + 'data.json'
d = json.load(open(p, encoding='utf8'))
d['p4bank'] = sets
json.dump(d, open(p, 'w', encoding='utf8'), ensure_ascii=False, indent=2)
print('đã ghi', len(sets), 'bộ vào data.json')
