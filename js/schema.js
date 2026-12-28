/* Single source of truth: the form (index.html) and the rules page (rules.html)
 * are both generated from this file.
 *
 * Field keys: id, type, label, req, help (shown under the label), tip (rules page
 * + help panel), max (characters), minWords/maxWords, min/maxNum/step, opts,
 * when(d, root) (conditional), unsure (wording or limit was not confirmed against
 * a 2026-27 source). In a list, `d` is the entry and `root` the whole form.
 */
(function (g) {
  const F = (type) => (id, label, o = {}) => ({ id, type, label, ...o });
  const text = F('text'), area = F('area'), radio = F('radio'), checks = F('checks'),
    select = F('select'), date = F('date'), month = F('month'), num = F('number'),
    email = F('email'), tel = F('tel'), list = F('list');
  const info = (html) => ({ type: 'info', html });
  const YN = ['Yes', 'No'];
  const R = { req: true }, U = { unsure: true };
  const has = (v, x) => Array.isArray(v) && v.includes(x);
  const GRADES = ['9', '10', '11', '12', 'Post-graduate'];
  const LEVELS = ['Regular/Standard', 'Accelerated', 'Advanced', 'AP (Advanced Placement)', 'College Prep', 'Dual enrollment', 'Gifted', 'Honors', 'IB (International Baccalaureate)', 'N/A'];
  const SUBJECTS = ['English', 'Mathematics', 'Science', 'History/Social Science', 'World Language', 'Computer Science', 'Arts', 'Career and Technical Education', 'Physical Education/Health', 'Religion', 'Other'];
  const STATES = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA PR RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ').concat('Outside the U.S.');
  const EDU = ['None', 'Some grade/primary school', 'Completed grade/primary school', 'Some high/secondary school', 'Graduated from high/secondary school (or equivalent)', 'Some trade school or community college', 'Graduated from trade school or community college', 'Some college/university', 'Graduated from college/university', 'Graduate school'];
  const DEGREES = ['Associate’s', 'Bachelor’s', 'Master’s', 'Business', 'Law', 'Medicine', 'Doctorate', 'Other'];
  const OCC = ['Accountant or actuary', 'Artist or performer', 'Business (clerical)', 'Business executive', 'Business owner', 'Clergy or religious worker', 'Computer programmer or analyst', 'Counselor or social worker', 'Educator', 'Engineer', 'Farmer or forester', 'Government or policy', 'Health care worker', 'Homemaker (full time)', 'Laborer', 'Lawyer or judge', 'Military', 'Nurse', 'Physician or dentist', 'Research scientist', 'Sales or marketing', 'Skilled trades', 'Unemployed', 'Undecided', 'Other'];

  const address = (p, o = {}) => [
    text(p + 'Line1', 'Address line 1', { ...R, tip: 'Street address or P.O. Box that can actually receive mail.', ...o }),
    text(p + 'Line2', 'Address line 2', { tip: 'Apartment, suite or unit. Leave blank if none.', ...o }),
    text(p + 'City', 'City', { ...R, ...o }),
    select(p + 'State', 'State/Province', { ...R, opts: STATES, ...o }),
    text(p + 'Zip', 'ZIP/Postal code', { ...R, max: 10, unsure: true, ...o }),
    text(p + 'Country', 'Country/region/territory', { ...R, ...o }),
  ];

  const independent = (d) => d.independent === 'Yes';
  const parent = (n) => {
    const p = 'p' + n;
    const known = { when: (d) => d[p + 'Type'] && !/limited/.test(d[p + 'Type']) };
    const alive = { when: (d) => known.when(d) && d[p + 'Living'] === 'Yes' };
    const college = { when: (d) => known.when(d) && EDU.indexOf(d[p + 'Edu']) >= 5 };
    return {
      id: 'parent' + n, title: 'Parent ' + n, when: (d) => !independent(d),
      fields: [
        radio(p + 'Type', 'Parent type', { ...R, ...U, opts: ['Mother', 'Father', 'I have limited information about this parent'], tip: 'Order does not matter: either parent can be 1 or 2. If you aren’t in contact, choose limited information; nothing further is required.' }),
        radio(p + 'Living', 'Is this parent living?', { ...R, ...known, opts: YN }),
        text(p + 'First', 'First/given name', { ...R, ...known }),
        text(p + 'Middle', 'Middle name', known),
        text(p + 'Last', 'Last/family/surname', { ...R, ...known }),
        text(p + 'Birth', 'Country of birth', known),
        email(p + 'Email', 'Preferred email', alive),
        tel(p + 'Phone', 'Preferred phone', alive),
        select(p + 'Occ', 'Occupation (former occupation, if retired or deceased)', { ...known, opts: OCC, unsure: true, tip: 'Ask your parent what they want listed. Be accurate, never inflate. “Other” opens a text box.' }),
        text(p + 'OccOther', 'Other occupation', { ...R, when: (d) => known.when(d) && d[p + 'Occ'] === 'Other' }),
        text(p + 'Employer', 'Name of employer', known),
        select(p + 'Edu', 'Highest education level', { ...R, ...known, opts: EDU, tip: 'Professional degrees (JD, MD, MBA) count as graduate school. Trade/community college or higher opens the college questions.' }),
        list(p + 'Colleges', 'Total number of institutions attended', { ...college, mode: 'count', limit: 5, unsure: true, item: 'Institution', tip: 'Count each trade school, college or graduate program attended for at least one semester.', fields: [
          text('name', 'College name', R),
          select('degree', 'Degree received', { opts: ['None'].concat(DEGREES) }),
          text('year', 'Year received', { pattern: '^(19|20)\\d\\d$', patternMsg: 'Enter a 4-digit year.' }),
        ] }),
      ],
    };
  };

  const test = (name) => (d) => d.selfReport === 'Yes' && has(d.tests, name);
  const score = (id, label, lo, hi, step, o = {}) => num(id, label, { min: lo, maxNum: hi, step, ...o });
  const testSub = (id, title, name, fields) => ({ id, title, when: test(name), fields });
  const courseFields = [
    select('subject', 'Subject', { ...R, opts: SUBJECTS, unsure: true }),
    text('name', 'Course name', { ...R, tip: 'Type it EXACTLY as it appears on your transcript, abbreviations included.' }),
    select('level', 'Course level', { ...R, opts: LEVELS, unsure: true, tip: 'Only pick Honors, Accelerated or Gifted if your transcript says so.' }),
    text('grade', 'Grade(s)', { ...R, tip: 'Copy precisely. If only a final grade is shown, enter only that one.' }),
    text('credits', 'Credits', { tip: 'As shown on the transcript.' }),
  ];
  const gradeSub = (n) => ({
    id: 'g' + n, title: n + 'th grade', when: (d) => d.haveTranscript === 'Yes',
    intro: 'Enter only courses that have an official grade on your transcript.',
    fields: [
      text(`g${n}School`, 'School', R),
      text(`g${n}Year`, 'School year', { ...R, help: 'For example, 2024-2025' }),
      select(`g${n}Scale`, 'Grading scale', { ...R, opts: ['A-F', '0-100', '1-4', '1-10', 'Pass/Fail', 'Other'], unsure: true }),
      select(`g${n}Sched`, 'Schedule', { ...R, opts: ['Full year', 'Semester', 'Trimester', 'Quarter', 'Block'], unsure: true }),
      list(`g${n}Courses`, 'Courses', { ...R, mode: 'add', limit: 20, unsure: true, item: 'Course', fields: courseFields }),
      checks(`g${n}Done`, 'Verification', { ...R, opts: ['I have reported all of my courses for this year'] }),
    ],
  });

  const SECTIONS = [
    { id: 'profile', title: 'Profile', subs: [
      { id: 'personal', title: 'Personal Information', fields: [
        text('first', 'First/given name', { ...R, tip: 'Legal name exactly as on official documents (passport, birth certificate, transcript). Pick one version and use it everywhere.' }),
        text('middle', 'Middle name', { tip: 'Leave blank if you don’t have one.' }),
        text('last', 'Last/family/surname', { ...R, tip: 'Must match your transcript and test registrations. Capitalize normally.' }),
        select('suffix', 'Suffix', { opts: ['Jr.', 'Sr.', 'II', 'III', 'IV', 'V'], unsure: true }),
        radio('hasPreferred', 'Would you like to share a different first name that people call you?', { ...R, opts: YN, tip: 'For a nickname, middle name or chosen name.' }),
        text('preferred', 'Different first name', { ...R, when: (d) => d.hasPreferred === 'Yes', tip: 'First name only.' }),
        radio('hasFormer', 'Do you have any materials under a former legal name?', { ...R, opts: YN, tip: 'Yes if a transcript, score report or aid form shows an old name.' }),
        text('formerFirst', 'Former first name', { when: (d) => d.hasFormer === 'Yes' }),
        text('formerMiddle', 'Former middle name', { when: (d) => d.hasFormer === 'Yes' }),
        text('formerLast', 'Former last name', { when: (d) => d.hasFormer === 'Yes' }),
        date('dob', 'Date of birth', { ...R, past: true, tip: 'U.S. order: month, day, year.' }),
      ] },
      { id: 'address', title: 'Address', fields: [
        info('<h3>Permanent home address</h3>'),
        ...address('home'),
        radio('altAddr', 'Alternate mailing address', { ...R, opts: ['No alternate address', 'Send mail to temporary or alternate address'], tip: 'Choose an alternate only if mail can’t reach you at home for the next nine months, e.g. boarding school, or you prefer a P.O. Box.' }),
        ...[date('altFrom', 'From', R), date('altTo', 'To', { ...R, after: 'altFrom' }), ...address('alt')]
          .map((f) => ({ ...f, when: (d) => /^Send/.test(d.altAddr || '') })),
      ] },
      { id: 'contact', title: 'Contact Details', fields: [
        email('email', 'Email address', { ...R, tip: 'One you check daily, with an appropriate address. Consider one just for applications.' }),
        radio('phoneType', 'Preferred phone', { ...R, opts: ['Home', 'Mobile'] }),
        tel('phone', 'Preferred phone number', { ...R, tip: 'Admissions offices may call it. Set up a neutral voicemail greeting.' }),
        radio('altPhoneType', 'Alternate phone', { ...R, opts: ['Home', 'Mobile', 'No other telephone'], tip: 'Most students choose “No other telephone”.' }),
        tel('altPhone', 'Alternate phone number', { ...R, when: (d) => d.altPhoneType && !/^No/.test(d.altPhoneType) }),
      ] },
      { id: 'demographics', title: 'Demographics', intro: 'Most questions here are optional and may be left blank.', fields: [
        checks('gender', 'Gender', { ...U, opts: ['Female', 'Male', 'Nonbinary', 'Add another gender'], tip: 'Optional; mark as many as apply.' }),
        text('genderOther', 'Another gender', { when: (d) => has(d.gender, 'Add another gender') }),
        radio('legalSex', 'Legal sex', { ...R, ...U, opts: ['Female', 'Male', 'X or another legal sex'], tip: 'Required for federal reporting. Answer according to your legal documents.' }),
        checks('pronouns', 'Pronouns', { ...U, opts: ['He/Him', 'She/Her', 'They/Them', 'Add another pronoun set'], tip: 'Optional; mark as many as apply.' }),
        text('pronounsOther', 'Another pronoun set', { when: (d) => has(d.pronouns, 'Add another pronoun set') }),
        select('military', 'U.S. Armed Forces status', { ...U, opts: ['None', 'Currently serving', 'Previously served', 'Current dependent'], tip: 'Choose dependent if a parent or guardian serves and you don’t.' }),
        radio('hispanic', 'Are you Hispanic or Latino/a/x?', { opts: YN, tip: 'Optional. Race and ethnicity answers are hidden from the application PDF colleges read.' }),
        checks('race', 'Regardless of your answer to the prior question, please indicate how you identify yourself. (Select one or more)', { ...U, opts: ['American Indian or Alaska Native', 'Asian', 'Black or African American', 'Native Hawaiian or Other Pacific Islander', 'White'], tip: 'Optional.' }),
      ] },
      { id: 'language', title: 'Language', fields: [
        list('languages', 'Number of languages you are proficient in', { ...R, mode: 'count', limit: 5, unsure: true, item: 'Language', tip: 'Include English if you’re proficient. Only list a language you could hold up in an interview, or tick just the skills you have.', fields: [
          text('name', 'Language', R),
          checks('skills', 'Language proficiency (Check all that apply)', { ...R, opts: ['First Language', 'Speak', 'Read', 'Write', 'Spoken at Home'] }),
        ] }),
      ] },
      { id: 'geography', title: 'Geography and Nationality', fields: [
        text('birthCountry', 'Birth country/region/territory', { tip: 'Optional.' }),
        text('birthCity', 'City of birth', { tip: 'Optional.' }),
        num('yearsUS', 'Number of years you have lived in the U.S.', { min: 0, maxNum: 99, step: 1, tip: 'Round to the nearest year.' }),
        num('yearsOut', 'Number of years you have lived outside the U.S.', { min: 0, maxNum: 99, step: 1, tip: 'Round to the nearest year.' }),
        radio('citizenship', 'Select your citizenship status', { ...R, opts: ['U.S. citizen or U.S. national', 'U.S. dual citizen', 'U.S. permanent resident (green card holder)', 'U.S. resident with other status', 'Citizen of a non-U.S. country'], tip: 'Answer as of today. “U.S. resident with other status” covers DACA, DED, TPS, undocumented, refugee, asylee and pending status. International students choose “Citizen of a non-U.S. country” even if living in the U.S. The real form may also ask for a Social Security number; this app never does.' }),
        { type: 'info', when: (d) => /^(united states|usa?$|u\.s)/i.test(d.birthCountry || '') && /other status/.test(d.citizenship || ''), html: '<div class="callout"><strong>Double check your citizenship status</strong><br>If you were born in the U.S., you should select “U.S. citizen or U.S. national”, not “U.S. resident with other status”.</div>' },
        text('citizenOf', 'Country or countries of citizenship', { ...R, when: (d) => d.citizenship && !/^U\.S\. citizen/.test(d.citizenship) }),
      ] },
      { id: 'feewaiver', title: 'Common App Fee Waiver', fields: [
        info('<p>You may be eligible for application fee waivers if you meet one or more of the following criteria:</p><ul><li>You are enrolled in or eligible for the federal free or reduced price lunch program.</li><li>You have received or are eligible for an SAT or ACT fee waiver.</li><li>Your family income falls within the USDA Food and Nutrition Service guidelines.</li><li>Your family receives public assistance.</li><li>You are in a program that aids students from low-income families (e.g., GEAR UP, TRIO).</li><li>You live in federally subsidized public housing, a foster home, or are homeless.</li><li>You are a ward of the state or an orphan.</li><li>You have received or are eligible for a Pell Grant.</li><li>You can provide a supporting statement from a school official, college access counselor, financial aid officer, or community leader.</li></ul>'),
        radio('waiver', 'Do you meet one or more of the Common App fee waiver eligibility criteria?', { ...R, opts: YN, tip: 'Meeting one criterion is enough. Your counselor will be asked to verify it.' }),
        checks('waiverAck', 'Affirmation', { ...R, when: (d) => d.waiver === 'Yes', opts: ['I understand that colleges have different policies on who can use the Common App fee waiver.'], tip: 'New for 2026–27: a college may accept the waiver for all students, U.S. students only, or none.' }),
        text('waiverSig', 'Signature', { ...R, when: (d) => d.waiver === 'Yes', tip: 'Type your full legal name.' }),
      ] },
    ] },

    { id: 'family', title: 'Family', subs: [
      { id: 'household', title: 'Household', fields: [
        info('<p>It’s helpful to know if you’re financially independent from your parents. You may be considered an independent student if you have 1 or more of these statuses:</p><ul><li>Active duty military or veteran</li><li>Currently married (not separated or divorced)</li><li>Have children or live with people you’re financially responsible for</li><li>Have a legal guardian other than a parent or step-parent</li><li>In foster care</li><li>Legally emancipated minor</li><li>Orphan (no biological or adoptive parents)</li><li>Self-supporting and homeless or at risk of being homeless</li><li>Ward of the court or state</li></ul>'),
        radio('independent', 'Do any of these statuses apply to you?', { ...R, opts: YN, tip: '“Yes” removes the parent and sibling questions. Anyone 23 or older by the end of the cycle also counts as independent.' }),
        radio('parentBach', 'Do one or more of your parents have a bachelor’s degree or higher?', { ...R, when: independent, opts: ['Yes', 'No', 'I don’t know'], help: 'This includes degrees earned in countries other than the U.S.', tip: 'Used to identify first-generation students.' }),
        checks('liveWith', 'Who do you live with?', { opts: ['By myself', 'Family (parents, siblings, children, grandparents, etc.)', 'Legal or foster guardian', 'Roommates', 'Spouse or partner', 'Other'], help: 'Select all that apply.' }),
        text('liveOther', 'Please describe your living situation', { ...R, max: 100, when: (d) => has(d.liveWith, 'Other'), tip: 'Use Additional Information if you need more room.' }),
        radio('children', 'Do you have any children?', { opts: YN }),
        select('marital', 'Parents’ marital status (relative to each other)', { ...R, ...U, when: (d) => !independent(d), opts: ['Never Married', 'Married', 'Civil Union/Domestic Partners', 'Separated', 'Divorced', 'Widowed'], tip: 'Relative to each other, not to a new spouse. Should match your FAFSA.' }),
        text('divorceYear', 'Year of divorce', { when: (d) => !independent(d) && d.marital === 'Divorced', pattern: '^(19|20)\\d\\d$', patternMsg: 'Enter a 4-digit year.', tip: 'Four-digit year.' }),
        list('steps', 'Number of step-parents you wish to list', { when: (d) => !independent(d) && ['Divorced', 'Never Married', 'Widowed'].includes(d.marital), mode: 'count', limit: 4, unsure: true, item: 'Step-parent', fields: [text('name', 'Full name', R), select('edu', 'Highest education level', { opts: EDU })] }),
      ] },
      parent(1), parent(2),
      { id: 'sibling', title: 'Sibling', when: (d) => !independent(d), fields: [
        list('siblings', 'Please specify number of siblings, if any', { ...R, mode: 'count', limit: 10, item: 'Sibling', help: 'You may add siblings, half-siblings, or step-siblings.', tip: 'Up to 10 (raised from 5 for 2026–27). Put any more in Additional Information.', fields: [
          text('name', 'Full name', R), num('age', 'Age', { ...R, min: 0, maxNum: 99, step: 1 }),
          select('rel', 'Relationship to you', { opts: ['Brother', 'Sister', 'Half-sibling', 'Step-sibling', 'Sibling'], unsure: true }),
          select('edu', 'Education level', { opts: EDU }),
        ] }),
      ] },
    ] },

    { id: 'education', title: 'Education', subs: [
      { id: 'school', title: 'Current or Most Recent Secondary School', fields: [
        text('school', 'Current or most recent secondary/high school', { ...R, tip: 'The real form uses a “Find School” lookup by name or CEEB code. Homeschooled students should search “home school”.' }),
        text('ceeb', 'CEEB code', { pattern: '^\\d{6}$', patternMsg: 'A CEEB code is 6 digits.', tip: 'Six digits. The real lookup fills this in; ask your counselor if unsure.' }),
        month('entry', 'Date of entry', { ...R, tip: 'When you started at this school. If you transferred, the date you started at the current one.' }),
        radio('boarding', 'Is this a boarding school?', { ...R, opts: YN }),
        radio('liveCampus', 'Do you live on campus?', { ...R, when: (d) => d.boarding === 'Yes', opts: YN }),
        radio('graduate', 'Did you or will you graduate from this school?', { ...R, opts: YN, tip: 'Still “Yes” if you’re a current student who expects to graduate.' }),
        month('gradDate', 'Graduation date', { ...R, when: (d) => d.graduate === 'Yes', after: 'entry', tip: 'Actual or expected date, from your school calendar.' }),
        checks('progress', 'Please indicate if any of these options will have affected your progression through or since secondary/high school. Check all that apply.', { ...R, exclusive: 'No change in progression', opts: ['Did or will graduate late', 'Did or will graduate early', 'Did or will take time off', 'Did or will take gap year', 'No change in progression'], unsure: true, tip: 'Standard four-year students check “No change in progression”. Mark a gap year only if it is certain and planned.' }),
        area('progressWhy', 'Please provide details about the change in progression that you indicated above.', { ...R, maxWords: 250, when: (d) => (d.progress || []).some((x) => !/^No/.test(x)), tip: 'State what happened, then why. Be factual and take responsibility where it’s due.' }),
      ] },
      { id: 'otherschools', title: 'Other Secondary/High Schools', fields: [
        list('otherSchools', 'If you have attended any secondary/high schools not listed in the previous section, please indicate the number of schools', { ...R, mode: 'count', limit: 3, unsure: true, item: 'School', tip: 'Usually 0, or 1 if you transferred. Count any school that issues a separate transcript; check with your counselor.', fields: [text('name', 'School name', R), month('from', 'From', R), month('to', 'To', { ...R, after: 'from' })] }),
        area('leftWhy', 'Please provide details about why you left each of the above secondary/high schools.', { ...R, maxWords: 250, unsure: true, when: (d) => +d.otherSchoolsCount > 0, tip: 'One or two sentences is usually enough. Don’t criticize the former school.' }),
      ] },
      { id: 'colleges', title: 'Colleges & Universities', fields: [
        list('collegesAttended', 'If you have ever taken coursework at a college or university, please indicate the number of colleges', { ...R, mode: 'count', limit: 3, unsure: true, item: 'College', tip: 'Include online, summer and dual enrollment, even with a poor grade. Do not count AP or IB classes at your high school. Omitting one can cost you an offer.', fields: [text('name', 'College name', R), checks('details', 'Course details', { ...R, opts: ['Dual enrollment with high school', 'Summer program', 'Credit awarded directly by college'] }), month('from', 'From', {}), month('to', 'To', { after: 'from' })] }),
      ] },
      { id: 'grades', title: 'Grades', intro: 'Have your official transcript in front of you.', fields: [
        num('classSize', 'Graduating class size (approx.)', { ...R, min: 1, maxNum: 99999, step: 1, tip: 'Approximate is fine but should be close to what your school reports.' }),
        select('rankType', 'Class rank reporting', { ...R, opts: ['Exact', 'Decile', 'Quintile', 'Quartile', 'None'], tip: 'Choose None if your school doesn’t rank. It won’t hurt you.' }),
        num('rank', 'Class rank', { ...R, min: 1, maxNum: 99999, step: 1, atMost: 'classSize', when: (d) => d.rankType === 'Exact', tip: 'Can’t exceed your class size.' }),
        select('rankBand', 'Class rank band', { ...R, opts: ['1st (top)', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'], unsure: true, when: (d) => ['Decile', 'Quintile', 'Quartile'].includes(d.rankType) }),
        select('gpaScale', 'GPA scale reporting', { ...R, opts: ['4', '5', '6', '7', '8', '9', '10', '11', '12', '20', '100', 'None'], unsure: true, tip: 'Many schools that weight grades are still on a 4-point scale. Ask your counselor.' }),
        num('gpa', 'Cumulative GPA', { ...R, min: 0, step: 'any', when: (d) => d.gpaScale && d.gpaScale !== 'None', tip: 'Copy exactly from your latest transcript; never estimate or recalculate.' }),
        radio('gpaWeight', 'GPA weighting', { ...R, opts: ['Weighted', 'Unweighted'], when: (d) => d.gpaScale && d.gpaScale !== 'None' }),
      ] },
      { id: 'courses', title: 'Current or Most Recent Year Courses', intro: 'List this year’s courses. For most students, that’s senior year.', fields: [
        list('courses', 'How many courses would you like to report?', { ...R, mode: 'count', limit: 15, unsure: true, item: 'Course', tip: 'Credit-bearing courses only. List hardest first: AP/IB, honors, core subjects, then electives. Count two one-semester classes separately. Tell colleges if your schedule changes.', fields: [
          select('subject', 'Course subject', { opts: SUBJECTS, unsure: true }),
          text('title', 'Course title', { ...R, tip: 'As on the transcript, but spell out unusual abbreviations (AP and IB are fine).' }),
          select('level', 'Course level', { opts: LEVELS, unsure: true, tip: 'Choose N/A if nothing fits.' }),
          select('sched', 'Course schedule', { ...R, opts: ['Full Year', 'First Semester', 'Second Semester', 'First Trimester', 'Second Trimester', 'Third Trimester'], tip: 'Use Full Year if you get fall and spring grades for the same course.' }),
        ] }),
        select('courseSystem', 'Please select the course scheduling system your institution is using', { ...R, opts: ['Semester', 'Trimester', 'Quarter', 'Yearly'], unsure: true, when: (d) => +d.coursesCount > 0 }),
      ] },
      { id: 'honors', title: 'Honors', fields: [
        radio('hasHonors', 'Do you wish to report any honors related to your academic achievements beginning with the ninth grade or international equivalent?', { ...R, opts: YN, tip: 'Academic honors only; put others with the related activity.' }),
        list('honors', 'How many honors do you wish to report?', { ...R, mode: 'count', limit: 5, from: 1, item: 'Honor', when: (d) => d.hasHonors === 'Yes', tip: 'Up to 5. Most impressive first (usually national, then state), then most recent.', fields: [
          text('title', 'Honors title', { ...R, max: 100, tip: 'Spell out local acronyms and add context: “Cosmos Award: two juniors chosen by faculty for science.”' }),
          checks('grades', 'Grade level', { ...R, opts: GRADES }),
          checks('level', 'Level(s) of recognition', { ...R, opts: ['School', 'State/Regional', 'National', 'International'] }),
        ] }),
      ] },
      { id: 'cbo', title: 'Community-Based Organizations', fields: [
        list('cbos', 'Number of community programs or organizations that have provided you with free assistance in your application process', { ...R, mode: 'count', limit: 3, unsure: true, item: 'Organization', tip: 'Free programs only. Never list one you paid for. Most helpful first.', fields: [text('name', 'Organization name', R), text('who', 'Counselor/mentor name', {}), email('email', 'Counselor/mentor email', {})] }),
      ] },
      { id: 'future', title: 'Future Plans', fields: [
        select('start', 'When do you plan to start college?', { ...R, opts: ['2026', '2027', '2028', '2029', '2030 or later'], tip: 'Carried over from account creation on the real form.' }),
        select('highestDegree', 'Highest degree you intend to earn', { ...R, opts: DEGREES.concat('Undecided'), tip: 'Your honest current goal. A combined BS/MD applicant chooses Medicine.' }),
        select('career', 'Career interest', { ...R, opts: OCC, unsure: true, tip: 'Not your major. Undecided is fine.' }),
        text('careerOther', 'Other career interest', { ...R, when: (d) => d.career === 'Other' }),
      ] },
    ] },

    { id: 'testing', title: 'Testing', subs: [
      { id: 'taken', title: 'Tests Taken', fields: [
        radio('selfReport', 'In addition to sending official score reports as required by colleges, do you wish to self-report scores or future test dates for any of the following standardized tests: ACT, SAT/SAT Subject, AP, IB, Cambridge, TOEFL, PTE Academic, IELTS, and Duolingo English Test?', { ...R, opts: YN, tip: '“No” is fine for test-optional colleges. Check each college’s policy first.' }),
        checks('tests', 'Indicate all tests you wish to report. Be sure to include tests you expect to take in addition to tests you have already taken.', { ...R, when: (d) => d.selfReport === 'Yes', opts: ['ACT Tests', 'SAT Tests', 'AP Subject Tests', 'IB Subject Tests', 'Cambridge', 'TOEFL iBT', 'PTE Academic', 'IELTS', 'Duolingo English Test'], tip: 'Report only what you wish to. Scores must match your official reports: colleges verify them after you enroll.' }),
        radio('leaving', 'Is promotion within your educational system based upon standard leaving examinations given at the end of lower and/or senior secondary school by a state or national leaving examinations board?', { opts: YN, unsure: true, tip: 'For international applicants. Actual or predicted results are accepted.' }),
      ] },
      testSub('act', 'ACT Tests', 'ACT Tests', [
        select('actPast', 'Number of past ACT scores you wish to report', { ...R, opts: ['0', '1', '2', '3', '4', '5'], unsure: true }),
        ...[score('actC', 'Highest composite score', 1, 36, 1, R), date('actCDate', 'Composite date', { ...R, past: true }), score('actE', 'Highest English score', 1, 36, 1), score('actM', 'Highest math score', 1, 36, 1), score('actR', 'Highest reading score', 1, 36, 1), score('actS', 'Highest science score', 1, 36, 1, { tip: 'Optional if your ACT had no Science section.' })].map((f) => ({ ...f, when: (d) => test('ACT Tests')(d) && +d.actPast > 0 })),
        select('actFuture', 'Number of future ACT sittings you expect', { ...R, opts: ['0', '1', '2', '3'], unsure: true, tip: 'If unsure, choose 0 so colleges don’t wait for scores.' }),
      ]),
      testSub('sat', 'SAT Tests', 'SAT Tests', [
        select('satPast', 'Number of past SAT scores you wish to report', { ...R, opts: ['0', '1', '2', '3', '4', '5'], unsure: true, tip: 'If your best section scores come from two dates, choose 2.' }),
        ...[score('satRW', 'Highest Evidence-Based Reading and Writing score', 200, 800, 10, R), date('satRWDate', 'Reading and Writing date', { ...R, past: true }), score('satM', 'Highest math score', 200, 800, 10, R), date('satMDate', 'Math date', { ...R, past: true })].map((f) => ({ ...f, when: (d) => test('SAT Tests')(d) && +d.satPast > 0 })),
        select('satFuture', 'Number of future SAT sittings you expect', { ...R, opts: ['0', '1', '2', '3'], unsure: true, tip: 'If unsure, choose 0.' }),
      ]),
      testSub('ap', 'AP Subject Tests', 'AP Subject Tests', [
        list('aps', 'Number of AP Tests you wish to report, including tests you expect to take', { ...R, mode: 'count', limit: 15, from: 1, unsure: true, item: 'AP Test', tip: 'Highest scores first. For future tests, enter the date and subject and leave the score blank.', fields: [month('date', 'Date taken or planned', R), text('subject', 'Subject', R), score('score', 'Score', 1, 5, 1, { tip: 'Leave blank for a test you haven’t taken.' })] }),
      ]),
      testSub('ib', 'IB Subject Tests', 'IB Subject Tests', [
        list('ibs', 'Number of IB Tests you wish to report, including tests you expect to take', { ...R, mode: 'count', limit: 15, from: 1, unsure: true, item: 'IB Test', tip: 'Highest scores first.', fields: [month('date', 'Date taken or planned', R), text('subject', 'Subject', R), radio('level', 'Level', { ...R, opts: ['Standard Level', 'Higher Level'] }), score('score', 'Score', 1, 7, 1, { tip: 'Leave blank if not yet taken.' })] }),
      ]),
      testSub('cambridge', 'Cambridge', 'Cambridge', [
        list('cams', 'Number of Cambridge exams you wish to report', { ...R, mode: 'count', limit: 15, from: 1, unsure: true, item: 'Exam', fields: [month('date', 'Date taken or planned', R), text('subject', 'Subject', R), text('grade', 'Grade', { tip: 'Actual grade; leave blank if not yet taken.' })] }),
      ]),
      testSub('toefl', 'TOEFL iBT', 'TOEFL iBT', [month('toeflDate', 'Test date', R), text('toefl', 'Total score', { tip: 'Fields were updated for 2026–27. Enter it exactly as your score report shows.' })]),
      testSub('pte', 'PTE Academic', 'PTE Academic', [month('pteDate', 'Test date', R), score('pte', 'Overall score', 10, 90, 1)]),
      testSub('ielts', 'IELTS', 'IELTS', [month('ieltsDate', 'Test date', R), score('ielts', 'Overall band score', 0, 9, 0.5)]),
      testSub('duolingo', 'Duolingo English Test', 'Duolingo English Test', [month('detDate', 'Test date', R), score('det', 'Overall score', 10, 160, 5)]),
    ] },

    { id: 'activities', title: 'Activities and experiences', subs: [
      { id: 'activitylist', title: 'Activities and experiences', fields: [
        info('<p>Reporting activities and experiences can help colleges better understand your life and interests. These might include:</p><ul><li>Arts or music</li><li>Clubs</li><li>Community engagement or volunteering</li><li>Employment or work</li><li>Family responsibilities</li><li>Hobbies</li><li>Sports</li><li>Other experiences that have been meaningful to you</li></ul>'),
        radio('hasActs', 'Would you like to report any activities?', { ...R, opts: YN, help: 'We recommend sharing activities or experiences you’ve participated in during the last few years.' }),
        list('acts', 'Activities', { ...R, mode: 'add', limit: 10, item: 'Activity', when: (d) => d.hasActs === 'Yes', help: 'Please list your activities in the order of their importance to you.', tip: 'Up to 10, but you don’t need to fill them all. Most important first; use the arrows to reorder.', fields: [
          select('type', 'Activity or experience type', { ...R, unsure: true, opts: ['Academic', 'Art', 'Athletics: Club', 'Athletics: JV/Varsity', 'Career Oriented', 'Community Service (Volunteer)', 'Computer/Technology', 'Cultural', 'Dance', 'Debate/Speech', 'Environmental', 'Family Responsibilities', 'Foreign Exchange', 'Foreign Language', 'Hobby', 'Internship', 'Journalism/Publication', 'Junior R.O.T.C.', 'LGBT', 'Music: Instrumental', 'Music: Vocal', 'Religious', 'Research', 'Robotics', 'School Spirit', 'Science/Math', 'Social Justice', 'Student Govt./Politics', 'Theater/Drama', 'Work (Paid)', 'Other Club/Activity'], tip: 'Look for a specific match before choosing Other.' }),
          radio('hasRole', 'Did you have a specific position or leadership role?', { opts: YN, tip: 'Optional from 2026–27.' }),
          text('role', 'Position/Leadership description', { ...R, max: 50, when: (a) => a.hasRole === 'Yes', tip: 'Short title: “Founder”, “Captain”, “First Chair Violinist”. It needn’t be official.' }),
          text('org', 'Organization or group (if applicable)', { max: 100, tip: 'Official, specific name, e.g. “Red Cross Club, Lincoln High School”.' }),
          area('desc', 'Please describe this activity, including what you accomplished and any recognition you received, etc.', { ...R, max: 150, short: true, tip: 'Fragments are fine. Start with strong verbs, add numbers, and don’t repeat the title or organization.' }),
          checks('grades', 'When did you participate?', { ...R, opts: ['9', '10', '11', '12', 'After graduating high school'], tip: 'For summers, use the grade you were about to enter.' }),
          checks('timing', 'Time of year', { ...R, opts: ['During school year', 'During school break', 'All year'], unsure: true, when: (a) => (a.grades || []).some((x) => !/^After/.test(x)) }),
          month('postStart', 'Month and year you started (after high school)', { ...R, when: (a) => has(a.grades, 'After graduating high school') }),
          num('hours', 'Hours spent per week', { ...R, min: 0, maxNum: 168, step: 'any', tip: 'Honest estimate; travel time counts.' }),
          num('weeks', 'Weeks spent per year', { ...R, min: 0, maxNum: 52, step: 1, tip: 'Use 52 only if it truly never pauses. Check that hours × weeks looks right.' }),
          radio('continue', 'I intend to participate in a similar activity in college.', { ...R, opts: YN }),
        ] }),
      ] },
      { id: 'responsibilities', title: 'Responsibilities and circumstances', intro: 'Share responsibilities or circumstances that take significant time or affect your ability to take part in other activities.', fields: [
        checks('resp', 'Select any that apply to you.', { ...R, unsure: true, exclusive: 'None of these', opts: ['Doing tasks for my family or household', 'Taking care of younger family members', 'Taking care of sick, disabled, or elderly family members', 'Taking care of my own child or children', 'Interpreting or translating for family members', 'Managing household finances or paying bills', 'Providing transportation for family members', 'Working at a paid job to contribute to household income', 'Farm or yard work (unpaid)', 'Commuting 60 or more minutes each way to school', 'Living without reliable internet', 'Living independently', 'Experiencing homelessness or unstable housing', 'Other', 'None of these'], tip: 'Honest context only. If it doesn’t apply, select “None of these” and continue.' }),
        text('respOther', 'Please describe', { ...R, when: (d) => has(d.resp, 'Other') }),
      ] },
    ] },

    { id: 'writing', title: 'Writing', subs: [
      { id: 'essay', title: 'Personal Essay', fields: [
        info('<p>The essay demonstrates your ability to write clearly and concisely on a selected topic and helps you distinguish yourself in your own voice. What do you want the readers of your application to know about you apart from courses, grades, and test scores? Choose the option that best helps you answer that question and write an essay of no more than 650 words, using the prompt to inspire and structure your response. Remember: 650 words is your limit, not your goal. Use the full range if you need it, but don’t feel obligated to do so. (The application won’t accept a response shorter than 250 words.)</p>'),
        radio('prompt', 'Select a prompt', { ...R, tip: 'No prompt is favored. Pick the story first, then the prompt it fits.', opts: [
          'Some students have a background, identity, interest, or talent that is so meaningful they believe their application would be incomplete without it. If this sounds like you, then please share your story.',
          'The lessons we take from obstacles we encounter can be fundamental to later success. Recount a time when you faced a challenge, setback, or failure. How did it affect you, and what did you learn from the experience?',
          'Reflect on a time when you questioned or challenged a belief or idea. What prompted your thinking? What was the outcome?',
          'Reflect on something that someone has done for you that has made you happy or thankful in a surprising way. How has this gratitude affected or motivated you?',
          'Discuss an accomplishment, event, or realization that sparked a period of personal growth and a new understanding of yourself or others.',
          'Describe a topic, idea, or concept you find so engaging that it makes you lose all track of time. Why does it captivate you? What or who do you turn to when you want to learn more?',
          'Share an essay on any topic of your choice. It can be one you’ve already written, one that responds to a different prompt, or one of your own design.'] }),
        area('essay', 'Personal essay', { ...R, minWords: 250, maxWords: 650, tip: 'Draft elsewhere, paste it in, then check spacing and special characters. Some colleges don’t require the essay; you can still send it.' }),
      ] },
      { id: 'additional', title: 'Additional Information', fields: [
        info('<h3>Challenges and circumstances</h3><p>Sometimes a student’s application and achievements may be impacted by challenges or other circumstances. This could involve:</p><ul><li>Access to a safe and quiet study space</li><li>Access to reliable technology and internet</li><li>Community disruption (violence, protests, teacher strikes, etc.)</li><li>Discrimination</li><li>Family disruptions (divorce, incarceration, job loss, health, loss of a family member, addiction, etc.)</li><li>Family or other obligations (caregiving, financial support, etc.)</li><li>Housing instability, displacement, or homelessness</li><li>Military deployment or activation</li><li>Natural disasters</li><li>Physical health and mental well-being</li><li>War, conflict, or other hardships</li></ul>'),
        radio('hasChallenge', 'Would you like to share any details about challenges or other circumstances you’ve experienced?', { ...R, opts: YN, tip: '“No” is a perfectly good answer.' }),
        area('challenge', 'Please describe the challenges or circumstances and how they have impacted you.', { ...R, maxWords: 250, when: (d) => d.hasChallenge === 'Yes', tip: 'Not an essay: a few factual sentences on what happened and its effect are enough.' }),
        radio('hasMore', 'Do you wish to provide details of circumstances or qualifications not reflected in the application?', { ...R, opts: YN, tip: 'Most students leave this out.' }),
        area('more', 'Additional details or qualifications', { ...R, maxWords: 300, when: (d) => d.hasMore === 'Yes', tip: 'New facts only (overflow activities, transcript context). No second essay, no résumé. Group items under short headings.' }),
      ] },
    ] },

    { id: 'cg', title: 'Courses & Grades', optional: true, subs: [
      { id: 'cgintro', title: 'Introduction', intro: 'Only some colleges require this section.', fields: [
        radio('haveTranscript', 'I can access a copy of my transcript(s) or official grades.', { ...R, opts: YN, tip: 'Don’t fill this in from memory. It does not replace your counselor’s official transcript.' }),
      ] },
      gradeSub(9), gradeSub(10), gradeSub(11),
      { id: 'othercourses', title: 'Other courses', when: (d) => d.haveTranscript === 'Yes', intro: 'Middle school or summer courses that appear on your transcript.', fields: [list('otherCourses', 'Other courses', { mode: 'add', limit: 20, unsure: true, item: 'Course', fields: courseFields })] },
    ] },
  ];

  // Repeated for every college added under My Colleges. Real questions vary by college.
  const COLLEGE_SUBS = [
    { id: 'info', title: 'College information', fields: [
      date('deadline', 'Application deadline', { tip: 'Copy it from the college’s own admissions site.' }),
      text('fee', 'Application fee and fee waiver policy', {}),
      select('testPolicy', 'Standardized test policy', { opts: ['Always required', 'Test optional', 'Test free (scores not considered)', 'Sometimes required'] }),
      radio('needsCG', 'Does this college require Courses & Grades?', { opts: YN }),
      area('notes', 'My notes', {}),
    ] },
    { id: 'general', title: 'General', fields: [
      select('term', 'Preferred start term', { ...R, opts: ['Fall 2027', 'Spring 2028', 'Summer 2027'], tip: 'Most students graduating in spring 2027 choose Fall 2027.' }),
      select('plan', 'Preferred admission plan', { ...R, opts: ['Regular Decision', 'Early Action', 'Early Action II', 'Restrictive Early Action', 'Early Decision', 'Early Decision II', 'Rolling Admission'], tip: 'Early Decision is binding: you, a parent and your counselor sign an agreement.' }),
      radio('need', 'Do you intend to pursue need-based financial aid?', { ...R, opts: YN, tip: 'This is not an aid application. You still file the FAFSA and any other required forms.' }),
      radio('merit', 'Do you intend to pursue merit-based scholarships?', { opts: YN, tip: 'Some need a separate form or essay.' }),
      radio('fullTime', 'Do you intend to be a full-time student?', { opts: YN }),
      radio('degreeProg', 'Do you intend to enroll in a degree program your first year?', { opts: YN }),
      radio('housing', 'Do you intend to live in college housing?', { opts: YN }),
      radio('useScores', 'Will you be submitting SAT or ACT scores as part of your application?', { opts: YN }),
    ] },
    { id: 'academics', title: 'Academics', fields: [
      text('major', 'Academic interest or major (first choice)', { ...R, tip: 'Check that the college offers it. Your choice can change which essays you get.' }),
      text('major2', 'Second choice', {}),
    ] },
    { id: 'supplement', title: 'Writing questions', intro: 'Copy in the college’s own prompts and set each word limit.', fields: [
      list('supps', 'Essay questions', { mode: 'add', limit: 12, unsure: true, item: 'Question', fields: [
        area('prompt', 'Prompt', { ...R, short: true }),
        num('limit', 'Word limit', { min: 1, maxNum: 2000, step: 1 }),
        area('answer', 'Your response', { ...R, wordsFrom: 'limit', tip: 'Limits are set by each college.' }),
      ] }),
    ] },
    { id: 'recs', title: 'Recommenders and FERPA', fields: [
      radio('ferpa', 'FERPA release: I waive my right to review all recommendations and supporting documents.', { ...R, opts: ['I waive my right', 'I do not waive my right'], tip: 'On the real form you do this once for all colleges, and your high school must be entered first. Most counselors advise waiving.' }),
      list('people', 'Recommenders', { mode: 'add', limit: 10, unsure: true, item: 'Recommender', tip: 'Get a firm yes in person before inviting anyone. Nothing is sent from this app.', fields: [text('name', 'Name', R), select('role', 'Type', { ...R, opts: ['Counselor', 'Teacher', 'Parent (ED agreement)', 'Other recommender'] }), email('email', 'Email', {})] }),
    ] },
  ];

  const COLLEGES = ['Amherst College', 'Arizona State University', 'Boston College', 'Boston University', 'Brown University', 'Carnegie Mellon University', 'Case Western Reserve University', 'Columbia University', 'Cornell University', 'Dartmouth College', 'Duke University', 'Emory University', 'Florida State University', 'George Washington University', 'Georgia Institute of Technology', 'Harvard University', 'Howard University', 'Johns Hopkins University', 'Michigan State University', 'New York University', 'Northeastern University', 'Northwestern University', 'Ohio State University', 'Pennsylvania State University', 'Princeton University', 'Purdue University', 'Rice University', 'Stanford University', 'Syracuse University', 'Tufts University', 'Tulane University', 'University of Chicago', 'University of Florida', 'University of Illinois Urbana-Champaign', 'University of Maryland', 'University of Massachusetts Amherst', 'University of Miami', 'University of Michigan', 'University of North Carolina at Chapel Hill', 'University of Notre Dame', 'University of Pennsylvania', 'University of Southern California', 'University of Texas at Austin', 'University of Virginia', 'University of Washington', 'University of Wisconsin-Madison', 'Vanderbilt University', 'Villanova University', 'Virginia Tech', 'Wake Forest University', 'Washington University in St. Louis', 'Williams College', 'Yale University'];

  const api = { SECTIONS, COLLEGE_SUBS, COLLEGES, MAX_COLLEGES: 20 };
  if (typeof module !== 'undefined') module.exports = api; else g.Schema = api;
})(this);
