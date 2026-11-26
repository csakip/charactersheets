import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Menu } from "primereact/menu";
import { MenuItem } from "primereact/menuitem";
import { Message } from "primereact/message";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { useRef, useState } from "react";
import { changePassword, logout } from "../supabase";

export default function UserMenu() {
  const menu = useRef<Menu>(null);
  const toast = useRef<Toast>(null);
  const [changePasswordVisible, setChangePasswordVisible] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const menuItems: MenuItem[] = [
    { label: "Jelszó módosítása", command: () => setChangePasswordVisible(true) },
    { separator: true },
    { label: "Kijelentkezés", command: () => void logout() },
  ];

  function hideDialog() {
    setChangePasswordVisible(false);
    setNewPassword("");
    setConfirmPassword("");
    setMessage("");
  }

  async function save() {
    if (newPassword.length < 6) {
      setMessage("A jelszónak legalább 6 karakter hosszúnak kell lennie.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage("A jelszavak nem egyeznek.");
      return;
    }

    setSaving(true);
    const { error } = await changePassword(newPassword);
    setSaving(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    hideDialog();
    toast.current?.show({
      severity: "success",
      summary: "Jelszó módosítva",
      life: 3000,
    });
  }

  return (
    <>
      <Menu model={menuItems} popup ref={menu} id='user_menu' pt={{ root: { className: "w-14rem" } }} />
      <Button
        icon='pi pi-cog'
        aria-label='Felhasználói menü'
        text
        size='small'
        className='p-0 w-1rem'
        tooltip='Felhasználói menü'
        onClick={(event) => menu.current?.toggle(event)}
      />
      <Dialog
        visible={changePasswordVisible}
        onHide={hideDialog}
        header='Jelszó módosítása'
        style={{ width: 400 }}
        modal
        footer={
          <div>
            <Button label='Mégse' icon='pi pi-times' onClick={hideDialog} className='p-button-text' />
            <Button
              label='Mentés'
              icon='pi pi-check'
              onClick={save}
              loading={saving}
              disabled={!newPassword || !confirmPassword || saving}
            />
          </div>
        }>
        <div className='flex flex-column gap-2'>
          <label htmlFor='new-password'>Új jelszó</label>
          <InputText
            id='new-password'
            type='password'
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className='w-full'
          />
          <label htmlFor='confirm-password'>Új jelszó újra</label>
          <InputText
            id='confirm-password'
            type='password'
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && save()}
            className='w-full'
          />
          {message && <Message severity='error' text={message} className='w-full' />}
        </div>
      </Dialog>
      <Toast ref={toast} position='top-right' />
    </>
  );
}
