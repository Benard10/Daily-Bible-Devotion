export const prayers = {
  'Sign of the Cross': 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
  'Our Father': 'Our Father, who art in heaven, hallowed be thy name. Thy kingdom come. Thy will be done on earth as it is in heaven. Give us this day our daily bread, and forgive us our trespasses, as we forgive those who trespass against us. And lead us not into temptation, but deliver us from evil. Amen.',
  'Hail Mary': 'Hail Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.',
  'Glory Be': 'Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.',
  'Apostles’ Creed': 'I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried. He descended into hell. On the third day he rose again from the dead. He ascended into heaven, and is seated at the right hand of God the Father almighty. From there he will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.',
  'Fatima Prayer': 'O my Jesus, forgive us our sins, save us from the fires of hell, lead all souls to heaven, especially those in most need of thy mercy.',
  'Hail Holy Queen': 'Hail, holy Queen, Mother of mercy, our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us, and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.\n\nPray for us, O holy Mother of God, that we may be made worthy of the promises of Christ.',
  'Closing Prayer': 'O God, whose only-begotten Son, by his life, death, and resurrection, has purchased for us the rewards of eternal life, grant, we beseech thee, that while meditating on these mysteries of the most holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise, through the same Christ our Lord. Amen.',
}

export const mysteries = {
  Joyful: { days: 'Monday and Saturday', decades: ['The Annunciation', 'The Visitation', 'The Nativity', 'The Presentation in the Temple', 'The Finding in the Temple'] },
  Sorrowful: { days: 'Tuesday and Friday', decades: ['The Agony in the Garden', 'The Scourging at the Pillar', 'The Crowning with Thorns', 'The Carrying of the Cross', 'The Crucifixion'] },
  Glorious: { days: 'Wednesday and Sunday', decades: ['The Resurrection', 'The Ascension', 'The Descent of the Holy Spirit', 'The Assumption of Mary', 'The Coronation of Mary'] },
  Luminous: { days: 'Thursday', decades: ['The Baptism of Jesus', 'The Wedding at Cana', 'The Proclamation of the Kingdom', 'The Transfiguration', 'The Institution of the Eucharist'] },
}

export const mysteriesByDay = ['Glorious', 'Joyful', 'Sorrowful', 'Glorious', 'Luminous', 'Sorrowful', 'Joyful']

export function rosarySteps(group) {
  return [
    { title: 'Opening prayers', instruction: 'On the crucifix, make the Sign of the Cross and pray the Apostles’ Creed. On the first large bead, pray the Our Father. On the next three small beads, pray one Hail Mary each for faith, hope, and charity. Finish with the Glory Be.', names: ['Sign of the Cross', 'Apostles’ Creed', 'Our Father', 'Hail Mary', 'Glory Be'] },
    ...mysteries[group].decades.map((title, index) => ({
      title,
      instruction: `Decade ${index + 1} of 5. Announce the mystery and pause to meditate. Pray the Our Father on the large bead, one Hail Mary on each of the ten small beads, then the Glory Be. You may add the Fatima Prayer.`,
      names: ['Our Father', 'Hail Mary', 'Glory Be', 'Fatima Prayer'],
    })),
    { title: 'Closing prayers', instruction: 'After the fifth decade, pray the Hail Holy Queen and the closing prayer. End with the Sign of the Cross.', names: ['Hail Holy Queen', 'Closing Prayer', 'Sign of the Cross'] },
  ]
}
