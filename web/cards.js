// Each row is English | characters | Peng'im | optional cue. Keep IDs stable for reviews.
const lessons = [
['Everyday greetings','chat',`Hello|汝好|le2 ho2|汝 means “you” and 好 means “good”.
Good morning|早|za2|A short greeting for the start of the day.
How are you?|汝好嗎？|le2 ho2 ma1|Try adding ma1 to the greeting you just learned.
I’m well|我好|ua2 ho2|Swap “you” for “I” to answer.
Goodbye|拜拜|bai3 bai3|Say it twice when you leave.`],
['Meeting people','people',`I / me|我|ua2
You|汝|le2
What’s your name?|汝名乜個？|le2 mian5 mih4 gai5|名 means “name”.
My name is …|我名…|ua2 mian5|Finish the sentence with your own name.
Long time no see|好久無睇|ho2 gu2 bho5 toin2|Use this when catching up with a friend.`],
['Being polite','heart',`Thank you|謝謝|sia7 sia7
Many thanks|濟謝|zoi7 sia7
Heartfelt thanks|感謝|gam2 sia7
May I ask …|請問|cia2 mung7|Use this before asking a stranger a question.
Excuse me|孬意思|mo2 i3 se3|Use this for a small mistake or inconvenience.`],
['At the table','cup',`Eat|食|ziah8
Rice / meal|飯|bung7
Eat a meal|食飯|ziah8 bung7
Have you eaten?|汝食飽無？|le2 ziah8 ba2 bho5|This can also be a friendly greeting.
I’m full|我食飽|ua2 ziah8 ba2|飽 means “full”.`],
['Tea time','cup',`Tea|茶|dê5
Water|水|zui2
Drink tea|食茶|ziah8 dê5|食 can refer to drinking too.
Drink water|食水|ziah8 zui2
Please have tea|請食茶|cia2 ziah8 dê5|Invite a guest to have tea.`],
['Counting to five','hash',`One|一|zêg8
Two|兩|no6|Use this form to count things.
Three|三|san1
Four|四|si3
Five|五|ngou6`],
['Six to ten','hash',`Six|六|lag8
Seven|七|cig4
Eight|八|boih4
Nine|九|gao2
Ten|十|zab8`],
['More numbers','hash',`Zero|零|lêng5
Eleven|十一|zab8 ig4
Twelve|十二|zab8 ri6|Use ri6 in this compound number.
Twenty|二十|ri6 zab8
One hundred|一百|zêg8 bêh4`],
['What shall we eat?','cup',`What do you want to eat?|汝欲食乜個？|le2 ain3 ziah8 mih4 gai5|Ask this when deciding on dinner.
I want to eat rice|我欲食飯|ua2 ain3 ziah8 bung7|Keep 我欲食 and change the food.
I want some water|我欲食水|ua2 ain3 ziah8 zui2|食 is also used for drinking.
What do you want?|汝欲乜個？|le2 ain3 mih4 gai5|乜個 means “what”.
I want some tea|我欲食茶|ua2 ain3 ziah8 dê5|Say it again with water instead of tea.`],
['Checking in at home','heart',`Have you eaten anything?|汝有食呀無？|le2 u6 ziah8 a1 bho5|Listen for the 有 … 無 question pattern.
Is there anything tasty to eat?|汝有好食個無？|le2 u6 ho2 ziah8 gai5 bho5|Ask what someone has to eat.
I haven’t eaten|我無食|ua2 bho5 ziah8|無 before the verb makes the answer negative.
I want to go|我欲去|ua2 ain3 ke3|Use 欲 before an action.
Do you want to go?|汝欲去無？|le2 ain3 ke3 bho5|Turn a statement into a yes or no question.`]
]
const cards=lessons.flatMap(([title,icon,rows],lesson)=>rows.split('\n').map(row=>{
 const [en,han,ping,cue]=row.split('|')
 return {en,han,ping,cue,lesson,id:han}
}))
