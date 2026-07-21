import { Schema } from '@kernel/decorators/Schema';

import { Controller } from '@application/contracts/Controller';
import { ConfirmForgotPasswordUseCase } from '@application/usecases/auth/ConfirmForgotPasswordUseCase';
import { Injectable } from '@kernel/decorators/Injectable';
import { ConfirmForgotPasswordBody, confirmForgotPasswordSchema } from './schemas/confirmForgotPasswordSchema';

@Injectable()
@Schema(confirmForgotPasswordSchema)
export class ConfirmForgotPasswordController extends Controller<'public', ConfirmForgotPasswordController.Response> {
  constructor(private readonly confirmForgotPasswordUSeCase: ConfirmForgotPasswordUseCase) {
    super();

  }
  protected override async handle({ body }: Controller.Request<'public', ConfirmForgotPasswordBody>): Promise<Controller.Response<ConfirmForgotPasswordController.Response>> {
    try {
      const { email, confirmationCode, password } = body;
      await this.confirmForgotPasswordUSeCase.execute({
        email,
        confirmationCode,
        password,
      });
    } catch { }

    return {
      statusCode: 204,
    };
  }
}

export namespace ConfirmForgotPasswordController {
  export type Response = null;
}
