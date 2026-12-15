import ImageAltFix from './image-alt';
import RemoveEmptyLinksFix from './remove-empty-links';

/**
 * Inline fixes, by the name an issue gives in its `fix` property.
 * A fix receives `clientId` and `onFixed`.
 */
export default {
	'image-alt': ImageAltFix,
	'remove-empty-links': RemoveEmptyLinksFix,
};
