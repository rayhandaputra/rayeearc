import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../../core/database/connection";
import { baseColumns, baseModelOptions } from "../../core/database/base-model";

export class InvitationModel extends Model {}
InvitationModel.init(
    {
        ...baseColumns(),
        user_id: { type: DataTypes.STRING(26), allowNull: false },
        slug: { type: DataTypes.STRING(120), allowNull: false },
        template_id: {
            type: DataTypes.STRING(64),
            allowNull: false,
            defaultValue: "floral-classic",
        },
        status: {
            type: DataTypes.STRING(16),
            allowNull: false,
            defaultValue: "draft",
        },
        expires_at: { type: DataTypes.DATE, allowNull: true },
        data: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
        theme: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    },
    baseModelOptions(SequelizeConnection.main, "invitations")
);

export class InvitationRsvpModel extends Model {}
InvitationRsvpModel.init(
    {
        ...baseColumns(),
        invitation_id: { type: DataTypes.STRING(26), allowNull: false },
        guest_name: { type: DataTypes.STRING(120), allowNull: false },
        attendance: {
            type: DataTypes.STRING(16),
            allowNull: false,
            defaultValue: "hadir",
        },
        guest_count: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 1 },
        message: { type: DataTypes.TEXT, allowNull: true },
    },
    baseModelOptions(SequelizeConnection.main, "invitation_rsvps")
);

export class InvitationWishModel extends Model {}
InvitationWishModel.init(
    {
        ...baseColumns(),
        invitation_id: { type: DataTypes.STRING(26), allowNull: false },
        name: { type: DataTypes.STRING(120), allowNull: false },
        message: { type: DataTypes.TEXT, allowNull: false },
        is_hidden: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    baseModelOptions(SequelizeConnection.main, "invitation_wishes")
);
