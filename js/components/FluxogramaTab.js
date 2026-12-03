import { useCourses } from '../composables/useCourses.js';
import { useIsMobile } from '../composables/useMediaQuery.js';
import { CourseDetailsModal } from './CourseDetailsModal.js';
import { DesktopBoard } from './desktop/DesktopBoard.js';
import { MobileBoard } from './mobile/MobileBoard.js';

const { provide } = Vue;

// Owns the single course store and hands it to whichever board fits the
// viewport via provide('courseStore'). Both boards share the same state, so
// switching viewport size keeps every placement and status.
export const FluxogramaTab = {
  components: { CourseDetailsModal, DesktopBoard, MobileBoard },
  setup() {
    const store = useCourses();
    provide('courseStore', store);
    const isMobile = useIsMobile();
    return { ...store, isMobile };
  },
  template: `
    <div class="h-full min-h-0 flex flex-col">
      <MobileBoard v-if="isMobile" />
      <DesktopBoard v-else />

      <CourseDetailsModal
        :open="!!detailsCourse"
        :course="detailsCourse"
        :prereq-names="detailsCourse ? resolveCourseNames(detailsCourse.prereqs) : []"
        :coreq-names="detailsCourse ? resolveCourseNames(detailsCourse.coreqs) : []"
        @close="closeDetails"
      />
    </div>
  `,
};
