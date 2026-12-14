import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { useCurrentProfile } from "@/entities/profile";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import {
  Modal,
  ModalBody,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@/shared/ui/modal/modal";
import { useSaveProfileHeader } from "@/widgets/account/model/use-save-profile-header";

interface ProfileHeaderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ProfileHeaderFormValues {
  firstName: string;
  lastName: string;
  secondName: string;
  phoneNumber: string;
}

export function ProfileHeaderModal({
  open,
  onOpenChange,
}: ProfileHeaderModalProps) {
  const profile = useCurrentProfile().data;
  const saveProfileHeader = useSaveProfileHeader();

  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<ProfileHeaderFormValues>({
    mode: "onTouched",
    defaultValues: {
      firstName: profile?.first_name ?? "",
      lastName: profile?.last_name ?? "",
      secondName: profile?.second_name ?? "",
      phoneNumber: profile?.phone_number ?? "",
    },
  });

  const submit = handleSubmit((values) => {
    saveProfileHeader.mutate(
      {
        profile: {
          first_name: values.firstName.trim() || null,
          last_name: values.lastName.trim() || null,
          second_name: values.secondName.trim() || null,
          phone_number: values.phoneNumber.trim() || null,
        },
        avatarFile: null,
        removeAvatar: false,
      },
      {
        onSuccess: () => {
          toast.success("Профиль обновлён");
          onOpenChange(false);
        },
      },
    );
  });

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      className="rounded-[20px] sm:max-w-178"
    >
      <ModalHeader>
        <ModalTitle>Редактирование профиля</ModalTitle>
        <ModalDescription className="sr-only">
          Форма редактирования фамилии, имени, отчества и телефона
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <form id="profile-header-form" onSubmit={submit} noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Controller
              name="lastName"
              control={control}
              rules={{ required: "Введите фамилию" }}
              render={({ field, fieldState }) => (
                <Input
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  label="Фамилия"
                  placeholder="Фамилия"
                  autoComplete="family-name"
                  error={fieldState.error?.message}
                />
              )}
            />

            <Controller
              name="firstName"
              control={control}
              rules={{ required: "Введите имя" }}
              render={({ field, fieldState }) => (
                <Input
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  label="Имя"
                  placeholder="Имя"
                  autoComplete="given-name"
                  error={fieldState.error?.message}
                />
              )}
            />

            <Controller
              name="secondName"
              control={control}
              render={({ field }) => (
                <Input
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  label="Отчество"
                  placeholder="Отчество"
                  autoComplete="additional-name"
                />
              )}
            />

            <Controller
              name="phoneNumber"
              control={control}
              render={({ field }) => (
                <Input
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  label="Телефон"
                  placeholder="+7 999 000-00-00"
                  autoComplete="tel"
                />
              )}
            />
          </div>
        </form>
      </ModalBody>

      <ModalFooter>
        <Button
          type="submit"
          form="profile-header-form"
          size="lg"
          disabled={!isValid || saveProfileHeader.isPending}
        >
          {saveProfileHeader.isPending ? "Сохранение..." : "Сохранить"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
