// Published revision of the existing A1 reading catalog lesson.
export const cozyHomeV1 = {
  episodeId: 'a1-reading-9',
  revision: 1,
  skill: 'reading',
  title: 'My Cozy Home',
  passage: [
    'My name is Lily. I live in a nice house. It is not very big, but it is cozy. I love my home!',
    'My house has three rooms. There is a living room, a kitchen, and a bedroom. In the living room, I watch TV with my family. We have a soft sofa. The kitchen is where my mom cooks yummy food. I help her sometimes.',
    'My bedroom is my favorite place. It has a bed, a small table, and a chair. I sleep here every night. I also have a small garden outside. There are pretty flowers in it. I like to play with my dog, Max, in the garden. My home makes me happy.',
  ].join('\n\n'),
  translation: [
    'Tên tôi là Lily. Tôi sống trong một ngôi nhà đẹp. Nó không quá lớn, nhưng rất ấm cúng. Tôi yêu ngôi nhà của mình!',
    'Nhà tôi có ba phòng. Có một phòng khách, một nhà bếp và một phòng ngủ. Trong phòng khách, tôi xem TV với gia đình mình. Chúng tôi có một chiếc ghế sofa mềm mại. Nhà bếp là nơi mẹ tôi nấu những món ăn ngon. Thỉnh thoảng tôi giúp mẹ.',
    'Phòng ngủ là nơi tôi yêu thích nhất. Ở đó có một chiếc giường, một cái bàn nhỏ và một cái ghế. Tôi ngủ ở đây mỗi đêm. Tôi cũng có một khu vườn nhỏ bên ngoài với những bông hoa xinh đẹp. Tôi thích chơi với chú chó Max trong vườn. Ngôi nhà của tôi làm tôi hạnh phúc.',
  ].join('\n\n'),
  warmup: [],
  questions: [
    {
      id: 'rooms',
      objective: 'read-for-details',
      prompt: "How many rooms does Lily's house have?",
      options: [{ id: 'two', label: 'Two' }, { id: 'three', label: 'Three' }, { id: 'four', label: 'Four' }],
      correctOptionId: 'three',
      explanation: 'Lily viết: “My house has three rooms.”',
    },
    {
      id: 'where-tv',
      objective: 'read-for-details',
      prompt: 'Where does Lily watch TV?',
      options: [
        { id: 'kitchen', label: 'In the kitchen' },
        { id: 'bedroom', label: 'In the bedroom' },
        { id: 'living-room', label: 'In the living room' },
      ],
      correctOptionId: 'living-room',
      explanation: 'Lily xem TV với gia đình trong phòng khách.',
    },
    {
      id: 'outside',
      objective: 'read-for-details',
      prompt: 'What does Lily have outside her house?',
      options: [
        { id: 'tree', label: 'A big tree' },
        { id: 'garden', label: 'A small garden' },
        { id: 'pool', label: 'A swimming pool' },
      ],
      correctOptionId: 'garden',
      explanation: 'Lily có một khu vườn nhỏ ở bên ngoài.',
    },
  ],
};
