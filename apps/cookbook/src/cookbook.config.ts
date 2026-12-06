import { toUrlWithUtm } from './util/to-url-with-utm';

const WORKSHOP_SALES_END_DATE = new Date('2026-03-31');

export function getCookbookConfig() {
  const cohortUrl =
    'https://marmicode.io/cohorts/from-drift-to-trust-for-angular';
  const workshopUrl =
    'https://marmicode.io/workshops/pragmatic-angular-testing';

  const now = new Date();
  const isWorkshopActive = now <= WORKSHOP_SALES_END_DATE;
  const cohortAnnouncementBarUrl = toUrlWithUtm(cohortUrl, {
    medium: 'announcement-bar',
    campaign: 'from-drift-to-trust-for-angular',
  });

  return {
    courseUrl: 'https://courses.marmicode.io/courses/pragmatic-angular-testing',
    cohortUrl,
    workshopUrl,
    announcement: {
      id: 'from-drift-to-trust-for-angular',
      content: `🧭 Ship AI-generated Angular code you can trust. Join <a href="${cohortAnnouncementBarUrl}" target="_blank" rel="noopener noreferrer"><b>From Drift to Trust</b></a>, a 6-week cohort on test-first agentic engineering for Angular.&nbsp;<a href="${cohortAnnouncementBarUrl}" target="_blank" rel="noopener noreferrer">Join the waitlist →</a>`,
    },
    nextWorkshop: isWorkshopActive
      ? {
          inArticleUrl: toUrlWithUtm(workshopUrl, {
            campaign: 'pragmatic-angular-testing',
            medium: 'in-article',
          }),
        }
      : null,
    newsletter: {
      /* `post-json` answers with JSONP instead of redirecting to an HTML page. */
      endpoint:
        'https://marmicode.us3.list-manage.com/subscribe/post-json?u=915d6ba70c9c00912ba326214&id=71255f30c7&f_id=00dbc1e5f0',
      honeypotName: 'b_915d6ba70c9c00912ba326214_71255f30c7',
      tag: '10770715',
      scrollThresholdVh: 200,
      bottomHideThresholdVh: 100,
    },
  };
}
