// Dashboard widget: the lock at a glance (live tiles, connection, unlock button).

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { featureIds, lastKnown, unlockLock } from './devices/lock.js';

const logger = createLogger({ name: 'widgets' });

export const LOCK_STATUS_WIDGET = 'lock_status';
const ACTIONS = { UNLOCK: 'unlock' };

const text = (en, fr, de, es) => ({ en, fr, de, es });

export const WIDGETS = {
  [LOCK_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${LOCK_STATUS_WIDGET}`);
      if (!config.address) {
        return {
          ttl_seconds: 300,
          components: [
            {
              type: 'text',
              text: text(
                'Set the lock address in the integration settings.',
                "Renseignez l'adresse de la serrure dans les réglages de l'intégration.",
                'Geben Sie die Adresse des Schlosses in den Einstellungen ein.',
                'Indique la dirección de la cerradura en los ajustes de la integración.',
              ),
            },
          ],
        };
      }
      const features = featureIds(gladys, config);
      const { error } = lastKnown();
      return {
        ttl_seconds: 300,
        components: [
          {
            type: 'value',
            label: text('Lock', 'Serrure', 'Schloss', 'Cerradura'),
            icon: 'lock',
            device_feature: features.lock,
          },
          {
            type: 'value',
            label: text('Battery', 'Batterie', 'Batterie', 'Batería'),
            icon: 'battery',
            device_feature: features.battery,
          },
          {
            type: 'status',
            items: [
              {
                label: text('Connection', 'Connexion', 'Verbindung', 'Conexión'),
                icon: 'bluetooth',
                value: error
                  ? text('Unreachable', 'Injoignable', 'Nicht erreichbar', 'Inaccesible')
                  : text('Local', 'Locale', 'Lokal', 'Local'),
                color: error ? WIDGET_COLORS.DANGER : WIDGET_COLORS.SUCCESS,
              },
            ],
          },
          {
            type: 'button',
            label: text('Unlock', 'Déverrouiller', 'Entriegeln', 'Desbloquear'),
            icon: 'unlock',
            style: 'secondary',
            action: { key: ACTIONS.UNLOCK, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${LOCK_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.UNLOCK) {
        await unlockLock(gladys, config);
        return text('Unlocked.', 'Déverrouillée.', 'Entriegelt.', 'Desbloqueada.');
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull the widgets now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
