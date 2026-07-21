import 'reflect-metadata';

import { GetMeController } from '@application/controllers/accounts/GetMeControllet';
import { Registry } from '@kernel/di/Registry';
import { lambdaHttpAdapter } from '@main/adapters/lambdaHttpAdapter';

const controller = Registry.getInstance().resolve(GetMeController);
export const handler = lambdaHttpAdapter(controller);

