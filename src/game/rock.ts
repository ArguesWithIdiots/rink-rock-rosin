// Each row contains a question, the answer and two alternatives.
const deck = (name: string, rows: string) => ({
  name,
  cards: rows
    .trim()
    .split("\n")
    .map((row) => row.split("|")),
});
export const rockDecks = [
  deck(
    "Led Zeppelin",
    `
Which former Yardbird brought the group together in 1968?|Jimmy Page|Jeff Beck|Eric Clapton
Under what name did the group play its first Scandinavian dates?|The New Yardbirds|The High Numbers|The Birds
Who sang the lead on Good Times Bad Times?|Robert Plant|Paul Rodgers|Steve Marriott
Which musician doubled on bass and keyboards?|John Paul Jones|John Bonham|Jimmy Page
What takes centre stage during Moby Dick on Led Zeppelin II?|A drum solo|A harmonica solo|A piano solo
Which aircraft appears on the cover of the debut album?|The Hindenburg|The Spirit of St. Louis|The Graf Zeppelin II
What unusual tool did Jimmy Page use on his guitar during Dazed and Confused?|A violin bow|A piano hammer|A slide whistle
Which 1970 album came with a spinning wheel built into the sleeve?|Led Zeppelin III|Led Zeppelin II|Led Zeppelin
Which instrument opens Stairway to Heaven alongside the acoustic guitar?|Recorders|Bagpipes|Clarinets
What did the band call its own record label, launched in 1974?|Swan Song|Apple|Island
Which city’s tenement buildings appear on the Physical Graffiti cover?|New York|London|Chicago
Why was the original LP sleeve of In Through the Out Door hidden inside brown paper?|To conceal which of six covers you got|To mask a spelling error|To hide a bonus single
`,
  ),
  deck(
    "The Beatles",
    `
Which instrument did George Harrison introduce to Norwegian Wood?|Sitar|Banjo|Mandolin
Who wrote Taxman, the opening track on Revolver?|George Harrison|John Lennon|Ringo Starr
Which 1966 venue hosted the band’s last paid US concert?|Candlestick Park|Shea Stadium|Hollywood Bowl
Who produced Sgt. Pepper’s Lonely Hearts Club Band?|George Martin|Brian Wilson|Phil Spector
Which drummer wrote Octopus’s Garden?|Ringo Starr|Keith Moon|Ginger Baker
Where did the Beatles perform together in public for the last time in 1969?|An office rooftop|A railway station|A London park
Who is barefoot on the Abbey Road cover?|Paul McCartney|John Lennon|George Harrison
Which album reached shops last in the UK?|Let It Be|Abbey Road|The Beatles
`,
  ),
  deck(
    "The Rolling Stones",
    `
Who played the fuzz guitar riff on Satisfaction?|Keith Richards|Bill Wyman|Charlie Watts
Which member played sitar on Paint It Black?|Brian Jones|Mick Jagger|Mick Taylor
Who kept time behind the drum kit throughout 1965–70?|Charlie Watts|Bill Wyman|Ian Stewart
Which album opens with Sympathy for the Devil?|Beggars Banquet|Aftermath|Between the Buttons
Which guitarist joined in 1969 after Brian Jones left?|Mick Taylor|Ron Wood|Peter Green
Which park hosted the band’s free London concert in July 1969?|Hyde Park|Regent’s Park|Richmond Park
Who shares the powerful vocals with Mick Jagger on Gimme Shelter?|Merry Clayton|Dusty Springfield|Janis Joplin
What sits on the cover of Let It Bleed above a tyre and a clock?|A cake|A guitar|A telephone
Who designed the working zipper cover for Sticky Fingers?|Andy Warhol|Peter Blake|Roger Dean
Which country housed the villa where the Stones recorded much of Exile on Main St.?|France|Italy|Spain
Which former Faces guitarist joined the Stones in the mid-seventies?|Ronnie Wood|Jeff Beck|Mick Taylor
Which dance style helped shape the 1978 single Miss You?|Disco|Tango|Ska
`,
  ),
  deck(
    "The Who",
    `
Who played the bass breaks in My Generation?|John Entwistle|Pete Townshend|Roger Daltrey
Which musician became known for a windmill arm motion?|Pete Townshend|Keith Moon|John Entwistle
What did The Who Sell Out imitate between songs?|Radio commercials|Football commentary|Film trailers
Who sat in a bath of baked beans on that album cover?|Roger Daltrey|Keith Moon|Pete Townshend
What game does Tommy master in the 1969 rock opera?|Pinball|Billiards|Darts
Who played the drums at Woodstock?|Keith Moon|Mitch Mitchell|Ginger Baker
Where did the band record Live at Leeds in 1970?|A university|A church|A cinema
Which 1965 single features Roger Daltrey’s famous stutter?|My Generation|I Can See for Miles|Substitute
Which instrument plays the rushing solo near the end of Baba O’Riley?|Violin|Trumpet|Saxophone
Which youth subculture does Jimmy belong to in Quadrophenia?|Mods|Punks|Teddy boys
Who played the Pinball Wizard in the 1975 film Tommy?|Elton John|David Bowie|Rod Stewart
Which former Faces member took over on drums after Keith Moon died?|Kenney Jones|Ronnie Lane|Ian McLagan
`,
  ),
  deck(
    "The Jimi Hendrix Experience",
    `
Which city was Hendrix’s birthplace?|Seattle|Chicago|Memphis
In which city did the Experience form in 1966?|London|New York|San Francisco
Who played bass in the original trio?|Noel Redding|Billy Cox|Jack Bruce
Who played drums on Are You Experienced?|Mitch Mitchell|Buddy Miles|Keith Moon
What did Hendrix famously do with his guitar at Monterey Pop?|Set it on fire|Throw it in a lake|Give it to the mayor
Which songwriter wrote All Along the Watchtower?|Bob Dylan|Neil Young|Ray Davies
Which 1968 studio album filled two LPs?|Electric Ladyland|Axis: Bold as Love|Are You Experienced
Which anthem did Hendrix reinterpret at Woodstock?|The Star-Spangled Banner|God Save the Queen|La Marseillaise
`,
  ),
  deck(
    "Cream",
    `
How many musicians made up Cream?|Three|Four|Five
Which Cream guitarist had played with John Mayall’s Bluesbreakers?|Eric Clapton|Ginger Baker|Pete Townshend
Which bassist sang lead on White Room?|Jack Bruce|John Entwistle|Noel Redding
Who played the featured drum solo in Toad?|Ginger Baker|Charlie Watts|John Bonham
Which album featured Sunshine of Your Love?|Disraeli Gears|Fresh Cream|Goodbye
What set the two discs of Wheels of Fire apart?|Studio and live recordings|English and French lyrics|Acoustic and electric versions
Where were Cream’s London farewell concerts in 1968?|Royal Albert Hall|Wembley Stadium|The Cavern Club
Which Beatle co-wrote Badge with Clapton?|George Harrison|Paul McCartney|John Lennon
`,
  ),
  deck(
    "The Doors",
    `
Which city was home to the band’s beginnings in 1965?|Los Angeles|Boston|Seattle
Which member was studying film at UCLA along with Jim Morrison?|Ray Manzarek|Robby Krieger|John Densmore
What did Ray Manzarek often use to supply bass lines on stage?|A keyboard bass|A double bass|A tuba
Who played guitar and brought Light My Fire to the band?|Robby Krieger|Ray Manzarek|John Densmore
Which writer’s book The Doors of Perception inspired the name?|Aldous Huxley|Jack Kerouac|George Orwell
Which lengthy track closes the debut album?|The End|Light My Fire|The Crystal Ship
Which instrument did John Densmore play?|Drums|Guitar|Organ
Which 1970 studio album shares its name with a hotel?|Morrison Hotel|Strange Days|Waiting for the Sun
`,
  ),
  deck(
    "Pink Floyd",
    `
Who wrote the band’s early single Arnold Layne?|Syd Barrett|David Gilmour|Nick Mason
Which children’s book supplied the title The Piper at the Gates of Dawn?|The Wind in the Willows|Peter Pan|The Jungle Book
Which guitarist joined around the turn of 1968?|David Gilmour|Jeff Beck|Roger McGuinn
Who played drums on A Saucerful of Secrets?|Nick Mason|Richard Wright|Roger Waters
Which member primarily played keyboards?|Richard Wright|Roger Waters|Nick Mason
Which 1969 release paired a live disc with a studio disc?|Ummagumma|More|Atom Heart Mother
Which animal fills the cover of Atom Heart Mother?|A cow|A pig|A sheep
Which 1969 film did the group score for Barbet Schroeder?|More|Easy Rider|Blow-Up
What unusual sounds open Money before the bass comes in?|Coins and a cash register|Train whistles|A ticking clock
Who sang the soaring wordless vocal on The Great Gig in the Sky?|Clare Torry|Kate Bush|Sandy Denny
Which London building appears beneath an inflatable pig on Animals?|Battersea Power Station|St Paul’s Cathedral|Royal Albert Hall
What everyday object dominates the original cover art for The Wall?|White bricks|An iron gate|A wooden fence
`,
  ),
  deck(
    "Queen",
    `
Which guitarist built the Red Special with his father?|Brian May|John Deacon|Roger Taylor
Who designed the band’s crest using the members’ zodiac signs?|Freddie Mercury|Brian May|Roger Taylor
Which single about a high-society woman appeared on Sheer Heart Attack?|Killer Queen|Somebody to Love|Don’t Stop Me Now
Which 1975 album takes its title from a Marx Brothers film?|A Night at the Opera|Jazz|News of the World
Which bassist wrote You’re My Best Friend?|John Deacon|Roger Taylor|Freddie Mercury
What science did Brian May study at Imperial College London?|Astronomy|Botany|Geology
Which pair of songs opens News of the World?|We Will Rock You and We Are the Champions|Bicycle Race and Fat Bottomed Girls|Killer Queen and Now I’m Here
Who played drums and sang lead on I’m in Love with My Car?|Roger Taylor|Brian May|John Deacon
`,
  ),
  deck(
    "Fleetwood Mac",
    `
Which two musicians supplied the band’s name?|Mick Fleetwood and John McVie|Peter Green and Danny Kirwan|Stevie Nicks and Lindsey Buckingham
What instrument does Mick Fleetwood play?|Drums|Bass|Piano
Which duo joined the band at the turn of 1975?|Lindsey Buckingham and Stevie Nicks|Christine McVie and Bob Welch|Peter Green and Jeremy Spencer
Which song did Stevie Nicks name after a character in Mary Leader’s novel Triad?|Rhiannon|Sara|Christine
Who wrote and sang Dreams on Rumours?|Stevie Nicks|Christine McVie|Lindsey Buckingham
Which Rumours track credits all five members as writers?|The Chain|Go Your Own Way|Songbird
Which keyboard player wrote Don’t Stop?|Christine McVie|Stevie Nicks|Mick Fleetwood
Whose marching band appears on the title track of Tusk?|University of Southern California|Ohio State University|University of Michigan
`,
  ),
  deck(
    "Eagles",
    `
Which singer employed the future Eagles as backing musicians in 1971?|Linda Ronstadt|Joni Mitchell|Carole King
Who shared the writing credit for Take It Easy with Glenn Frey?|Jackson Browne|James Taylor|Don Henley
Which 1973 album drew on stories of Old West outlaws?|Desperado|On the Border|One of These Nights
Which founding member combined drumming with lead vocals?|Don Henley|Randy Meisner|Bernie Leadon
Which guitarist came to the band from a solo career and the James Gang?|Joe Walsh|Don Felder|Glenn Frey
Which hotel appears on the Hotel California cover?|The Beverly Hills Hotel|The Plaza|The Chelsea
Who played the two intertwined guitar leads at the end of Hotel California?|Don Felder and Joe Walsh|Glenn Frey and Bernie Leadon|Randy Meisner and Don Henley
Which studio album closed the decade for the band?|The Long Run|One of These Nights|On the Border
`,
  ),
  deck(
    "David Bowie",
    `
Which name was Bowie born with?|David Jones|David Byrne|David Davies
Which fictional astronaut did he introduce in 1969?|Major Tom|Rocket Man|Ziggy Stardust
Which guitarist played alongside Ziggy Stardust in the Spiders from Mars?|Mick Ronson|Mick Taylor|Mick Jones
Which 1971 album features Life on Mars?|Hunky Dory|Diamond Dogs|Young Americans
Which former Beatle co-wrote Fame with Bowie and Carlos Alomar?|John Lennon|George Harrison|Paul McCartney
Which 1976 film cast Bowie as an alien named Thomas Jerome Newton?|The Man Who Fell to Earth|Close Encounters of the Third Kind|Silent Running
Which alter ego is associated with Station to Station?|The Thin White Duke|Ziggy Stardust|Aladdin Sane
Which album completed the Berlin trilogy in 1979?|Lodger|Low|Heroes
`,
  ),
  deck(
    "Heart",
    `
Which sisters fronted Heart in the 1970s?|Ann and Nancy Wilson|Kate and Anna McGarrigle|June and Bonnie Pointer
Which Canadian city was a base for the group when they recorded their debut?|Vancouver|Toronto|Montreal
What instrument plays the rapid acoustic introduction to Crazy on You?|Guitar|Mandolin|Harpsichord
Which sister played that introduction?|Nancy Wilson|Ann Wilson|Carnie Wilson
Which Dreamboat Annie hit features a prominent synthesizer solo and a mysterious stranger?|Magic Man|Barracuda|Straight On
Which 1977 album opens with Barracuda?|Little Queen|Dog & Butterfly|Bébé le Strange
Which wind instrument did Ann Wilson play in addition to singing?|Flute|Oboe|Clarinet
Which 1978 album split its vinyl sides into heavier and gentler material?|Dog & Butterfly|Little Queen|Dreamboat Annie
`,
  ),
  deck(
    "Bruce Springsteen",
    `
Which state did Springsteen grow up in?|New Jersey|New York|Pennsylvania
Which seaside city appears in the title of his debut album?|Asbury Park|Atlantic City|Ocean City
What was the nickname of saxophonist Clarence Clemons?|The Big Man|The Professor|Little Steven
Who appears with Springsteen on the full wraparound sleeve of Born to Run?|Clarence Clemons|Roy Bittan|Max Weinberg
Which song opens Born to Run with harmonica and piano?|Thunder Road|Jungleland|Backstreets
Which two magazines put Springsteen on their covers in the same week in 1975?|Time and Newsweek|Rolling Stone and Life|People and Billboard
Which member of the E Street Band was known as the Professor?|Roy Bittan|Garry Tallent|Steven Van Zandt
Which album opens with Badlands and closes with its own title track?|Darkness on the Edge of Town|Born to Run|The Wild, the Innocent & the E Street Shuffle
`,
  ),
  deck(
    "Rock trivia",
    `
1965 · Who went electric at the Newport Folk Festival?|Bob Dylan|Donovan|Paul Simon
1965 · Which band made a hit of Mr. Tambourine Man?|The Byrds|The Kinks|The Hollies
1965 · Which duo recorded I Got You Babe?|Sonny & Cher|Simon & Garfunkel|The Everly Brothers
1965 · Which New York ballpark hosted the Beatles in August?|Shea Stadium|Yankee Stadium|Ebbets Field
1966 · Which group released Pet Sounds?|The Beach Boys|The Animals|The Byrds
1966 · Who sang These Boots Are Made for Walkin’?|Nancy Sinatra|Cher|Dusty Springfield
1966 · Which group debuted with Last Train to Clarksville?|The Monkees|The Lovin’ Spoonful|The Turtles
1966 · What unusual instrument provides the eerie high sound on Good Vibrations?|Electro-Theremin|Bass clarinet|Sitar
1967 · Which California festival featured both Janis Joplin and Jimi Hendrix?|Monterey Pop|Altamont|Woodstock
1967 · Who sang White Rabbit with Jefferson Airplane?|Grace Slick|Janis Joplin|Cass Elliot
1967 · Which band backed Janis Joplin at Monterey?|Big Brother and the Holding Company|The Grateful Dead|Buffalo Springfield
1967 · Who designed the banana cover for The Velvet Underground & Nico?|Andy Warhol|Peter Blake|Salvador Dalí
1968 · Which band released Music from Big Pink?|The Band|The Byrds|The Doors
1968 · Which instrument opens the Beatles’ Hey Jude alongside the vocal?|Piano|Trumpet|Violin
1968 · Who recorded Born to Be Wild for their debut album?|Steppenwolf|Deep Purple|Free
1968 · Which British trio released Wheels of Fire?|Cream|The Who|Traffic
1969 · In which town did Woodstock take place?|Bethel|Woodstock|Albany
1969 · Who opened Woodstock with an acoustic set?|Richie Havens|Joe Cocker|Joan Baez
1969 · Which band had a hit with Proud Mary?|Creedence Clearwater Revival|The Band|Santana
1969 · Which rock opera introduced the Pinball Wizard?|Tommy|Hair|Jesus Christ Superstar
1970 · Which pair released Bridge over Troubled Water?|Simon & Garfunkel|Sonny & Cher|The Everly Brothers
1970 · Whose solo album was called All Things Must Pass?|George Harrison|Paul McCartney|John Lennon
1970 · Which group released the album Paranoid?|Black Sabbath|Deep Purple|Free
1970 · Which guitarist was the namesake of the band that released Abraxas?|Carlos Santana|Eric Clapton|Jeff Beck
1971 · Which group released the album Who’s Next?|The Who|The Kinks|The Faces
1971 · Which record featured a working zipper on its original LP sleeve?|Sticky Fingers|Imagine|Led Zeppelin IV
1971 · Which singer-songwriter released the album Blue?|Joni Mitchell|Carole King|Carly Simon
1971 · Who organized the Concert for Bangladesh with Ravi Shankar?|George Harrison|John Lennon|Ringo Starr
1972 · Which band recorded the live double album Made in Japan?|Deep Purple|Black Sabbath|Uriah Heep
1972 · Whose double album was called Exile on Main St.?|The Rolling Stones|The Band|Santana
1972 · Who took a walk on the wild side on the album Transformer?|Lou Reed|Iggy Pop|David Bowie
1972 · Which singer released the album Harvest?|Neil Young|James Taylor|Van Morrison
1973 · Which band put a prism on the cover of The Dark Side of the Moon?|Pink Floyd|Yes|Genesis
1973 · Which Elton John double album borrowed a road from The Wizard of Oz?|Goodbye Yellow Brick Road|Honky Château|Madman Across the Water
1973 · Which band released the rock opera Quadrophenia?|The Who|Queen|The Kinks
1973 · Which former Beatle released Band on the Run with Wings?|Paul McCartney|John Lennon|George Harrison
1974 · Which Canadian trio released its debut album with Working Man?|Rush|Triumph|Bachman-Turner Overdrive
1974 · Who recorded Sweet Home Alabama?|Lynyrd Skynyrd|The Allman Brothers Band|ZZ Top
1974 · Which group released the double album The Lamb Lies Down on Broadway?|Genesis|Yes|King Crimson
1974 · Which band put Killer Queen on Sheer Heart Attack?|Queen|Kiss|Aerosmith
1975 · Which group released Toys in the Attic?|Aerosmith|Bad Company|Boston
1975 · Which musician released Blood on the Tracks?|Bob Dylan|Neil Young|Bruce Springsteen
1975 · Which Led Zeppelin double album included Kashmir?|Physical Graffiti|Houses of the Holy|Presence
1975 · Which band paid tribute to Syd Barrett with Shine On You Crazy Diamond?|Pink Floyd|Genesis|Yes
1976 · Which band opened its debut album with More Than a Feeling?|Boston|Kansas|Chicago
1976 · Who made a talk box famous on the live album Frampton Comes Alive!?|Peter Frampton|Jeff Beck|Joe Walsh
1976 · Which New York punk band released a debut album that opens with Blitzkrieg Bop?|Ramones|Television|Talking Heads
1976 · Which band played its farewell concert The Last Waltz in San Francisco?|The Band|The Byrds|Buffalo Springfield
1977 · Which group released Rumours?|Fleetwood Mac|Heart|The Eagles
1977 · Whose debut album included the song Psycho Killer?|Talking Heads|Blondie|The Cars
1977 · Which punk group released God Save the Queen during the Silver Jubilee?|Sex Pistols|The Clash|The Damned
1977 · Who sang the Jim Steinman songs on Bat Out of Hell?|Meat Loaf|Alice Cooper|David Bowie
1978 · Which debut album features the guitar instrumental Eruption?|Van Halen|The Cars|Dire Straits
1978 · Who released a debut album featuring Sultans of Swing?|Dire Straits|The Police|The Cars
1978 · Which band issued the album Some Girls?|The Rolling Stones|The Who|Cheap Trick
1978 · Which drummer played on the album Who Are You shortly before his death?|Keith Moon|John Bonham|Ginger Baker
1979 · Which band issued London Calling in the UK in December?|The Clash|The Jam|The Police
1979 · Who released the album Damn the Torpedoes with the Heartbreakers?|Tom Petty|Bob Seger|Bruce Springsteen
1979 · Which Australian band released Highway to Hell?|AC/DC|INXS|Midnight Oil
1979 · Which rock opera tells the story of a musician called Pink?|The Wall|Tommy|Quadrophenia
`,
  ),
  deck(
    "Electric guitar",
    `
What converts string vibration into an electrical signal?|A pickup|The bridge|A fret
What happens to the pitch when you fret a string closer to the bridge?|It rises|It falls|It stays the same
What does a pickguard protect?|The finish on the body|The speaker cone|The tuning pegs
What do you turn to adjust the tension of an individual string for tuning?|A tuning key|The tone knob|The pickup selector
Which pickup position usually gives a brighter, sharper sound?|Near the bridge|Near the neck|Halfway between them
Which effect gives a note the sweeping vowel sound heard in so much late sixties guitar playing?|Wah-wah|Echo|Tremolo
What is the highest open string on a standard six-string guitar?|E|B|G
How far apart are two adjacent frets in pitch?|A semitone|A whole tone|An octave
What happens at the twelfth fret compared with the open string?|One octave higher|One octave lower|A fifth higher
Which technique raises a fretted note by pushing the string sideways?|Bending|Palm muting|Fingerpicking
Which pickup uses two coils to reduce unwanted noise?|Humbucker|Single coil|Piezo saddle
What does a guitarist slip over a finger for smooth glides between pitches?|A slide|A capo|A plectrum
`,
  ),
];
export const general = rockDecks.length - 2,
  guitar = general + 1;
export const rockYears = Array.from(
  new Set(rockDecks[general].cards.map(([q]) => q.slice(0, 4))),
);
export const finishes = [
  ["Cherry", "Lagoon", "Honey", "Plum", "Midnight"],
  ["Ivory", "Black", "Mint"],
  ["Dots", "Diamonds", "Blocks"],
  ["Plain", "Lightning", "Racing stripes"],
];
export function rockGame() {
  return {
    current: 0,
    progress: rockDecks.map(() => ({
      index: 0,
      answer: -1,
      seen: [] as number[],
    })),
    design: [0, 0, 0, 0],
    saved: [] as number[][],
  };
}
export type Rock = ReturnType<typeof rockGame>;
export function validRock(r: Rock) {
  const design = (d: number[]) =>
    Array.isArray(d) &&
    d.length === 4 &&
    d.every((v, i) => Number.isInteger(v) && !!finishes[i][v]);
  return (
    Number.isInteger(r.current) &&
    !!rockDecks[r.current] &&
    design(r.design) &&
    Array.isArray(r.saved) &&
    r.saved.every(design) &&
    Array.isArray(r.progress) &&
    r.progress.length === rockDecks.length &&
    r.progress.every((q, i) => {
      const valid = (n: number) =>
        Number.isInteger(n) && !!rockDecks[i].cards[n];
      return (
        valid(q.index) &&
        [-1, 0, 1, 2, 3].includes(q.answer) &&
        Array.isArray(q.seen) &&
        q.seen.every(valid)
      );
    })
  );
}
