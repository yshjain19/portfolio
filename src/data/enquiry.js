export const topics = ['New project', 'Bug or issue', 'Collaboration', 'Other'];
export const statuses = ['New', 'Contacted', 'Resolved'];

export function parseEnquiry(data) {
  const field = key => typeof data[key] === 'string' ? data[key].trim() : '';
  const name = field('name');
  const email = field('email').toLowerCase();
  const subject = field('subject');
  const topic = field('topic');
  const message = field('message');
  if (!name || name.length > 80 || /[\r\n]/.test(name)) return { error: 'Enter your name.' };
  const [local, domain] = email.split('@');
  if (email.length > 254 || local.length > 64 || local.startsWith('.') || local.endsWith('.') ||
      email.includes('..') || domain?.split('.').some(part => !part || part.length > 63 || part.startsWith('-') || part.endsWith('-')) ||
      !/^[a-z0-9._%+'-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) {
    return { error: 'Enter an email address I can reply to.' };
  }
  if (!topics.includes(topic)) return { error: 'Choose a topic.' };
  if (subject.length < 3 || subject.length > 120 || /[\r\n]/.test(subject)) {
    return { error: 'Use 3–120 characters for the subject.' };
  }
  if (message.length < 10 || message.length > 4000) {
    return { error: 'Please describe the problem in 10–4,000 characters.' };
  }
  if ([name,email,subject,message].some(value => value.includes('\0'))) return { error: 'Invalid text.' };
  return { name, email, subject, topic, message };
}
