// Contact and host pages: one form each, marked with data-kind.
import { $, enquiryForm, me } from './app.js';
const form = $('form[data-kind]');
if (me) form.elements.email.value = me.email;
enquiryForm(form, form.dataset.kind, form.dataset.thanks);
